document.addEventListener("DOMContentLoaded", () => {
  //Mes elements html
  const searchForm = document.querySelector(".search-form");
  const searchInput = document.getElementById("search-input");
  const yearFilter = document.getElementById("year-filter");
  const alphabeticalSort = document.getElementById("alphabetical-sort");
  const typeButtons = document.querySelectorAll(".types button");
  const gridMusics = document.getElementById("grid-musics");

  const queriesByGenre = {
    tout: "hits francais",
    rap: "rap francais",
    pop: "pop francaise",
    "r&b": "rnb francais",
    rock: "rock francais",
    jazz: "jazz francais",
  };

  //lecteur audio
  const audio = new Audio();
  let currentPlayBtn = null;

  //Mettre à l'état initial à la fin de l'extrait
  audio.addEventListener("ended", () => {
    if (currentPlayBtn) {
      currentPlayBtn.textContent = "▶";
      currentPlayBtn = null;
    }
  });

  // Je stocke les musiques de l'api pour filtrer et trier
  let currentMusics = [];


  //Appel API
  async function searchMusic(term) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=fr&entity=song&limit=20`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Erreur : ${response.status}`);
      }
      const data = await response.json();
      // console.log("Résultats de la requete :", data.results);
      return data.results;
    } catch (error) {
      // console.error("Échec API :", error.message);
      return [];
    }
  }


  //Cards display
  function displayMusics(list) {
    gridMusics.innerHTML = "";

    if (list.length === 0) {
      gridMusics.innerHTML = "<p>Aucune musique trouvée.</p>";
      return;
    }

    for (const music of list) {
      let cover = "../images/vinyl.png";
      if (music.artworkUrl100) {
        cover = music.artworkUrl100.replace("100x100", "520x520");
      }

      const card = document.createElement("div");
      card.className = "card-music";
      card.innerHTML = `
        <img src="${cover}" alt="Pochette de ${music.trackName}" loading="lazy">
        <h2>${music.trackName}</h2>
        <div class="card-info">
          <div class="card-meta">
            <p class="card-artist">${music.artistName}</p>
            <p class="card-genre">${music.primaryGenreName}</p>
            <a href="${music.trackViewUrl}" target="_blank" class="card-link">Voir sur iTunes</a>
          </div>
          <button type="button" class="play-btn" aria-label="Écouter un extrait de ${music.trackName}">▶</button>
        </div>
      `;

      const playBtn = card.querySelector(".play-btn");

      //Pas d'extrait ? Alors btn désactivé
      if (!music.previewUrl) {
        playBtn.disabled = true;
      } else {
        playBtn.addEventListener("click", () => {
          // Play -> pause
          if (currentPlayBtn === playBtn && !audio.paused) {
            audio.pause();
            playBtn.textContent = "▶";
            currentPlayBtn = null;
            return;
          }
          // Mets à l'état initial au changement de son
          if (currentPlayBtn) {
            currentPlayBtn.textContent = "▶";
          }

          //Pause -> Play (nouvel extrait)
          audio.src = music.previewUrl;
          audio.play();
          playBtn.textContent = "⏸";
          currentPlayBtn = playBtn;
        });
      }

      gridMusics.appendChild(card);
    }
  }

  //Ecoute changement d'année ou ordre d'affichage
  yearFilter.addEventListener("change", () => {
    yearAndSort();
  });
  alphabeticalSort.addEventListener("change", () => {
    yearAndSort();
  });

  // Envoie les données de l'API à displayMusics
  async function loadMusics(searchWord, genre = "tout") {
    let term;

    //Barre de recherche vide
    if (searchWord === "") {
      term = queriesByGenre[genre];
      //Barre de recherche completée
    } else {
      term = searchWord;
    }

    const musics = await searchMusic(term);

    if (genre === "tout") {
      currentMusics = musics;
      yearAndSort();
      return;
    }

    //Je stocke les musiques filtrées dans un tableau pour trier par la suite
    const filteredMusics = [];
    for (const music of musics) {
      const musicGenre = (music.primaryGenreName).toLowerCase();
      if (musicGenre.includes(genre)) {
        filteredMusics.push(music);
      }
    }
    currentMusics = filteredMusics;
    yearAndSort();
  }


  // Barre de recherche
  searchForm.addEventListener("submit", (submitSearch) => {
    //Rechargement bloqué car un form recharge la page au moment du submit
    submitSearch.preventDefault();

    const searchWord = searchInput.value.trim();
    const activeButton = document.querySelector(".types button.active");
    let activeGenre = "tout";

    if (activeButton) {
      activeGenre = activeButton.dataset.genre;
    }

    loadMusics(searchWord, activeGenre);
  });


  //Genre
  for (const button of typeButtons) {
    button.addEventListener("click", () => {
      for (const btn of typeButtons) {
        btn.classList.remove("active");
      }
      button.classList.add("active");

      const genreSelected = button.dataset.genre;
      const searchWord = searchInput.value.trim();

      loadMusics(searchWord, genreSelected);
    });
  }

  //Filtre année
  function filterByYear(musics) {
    const selectedYear = yearFilter.value;
    const resultByYear = [];

    for (const music of musics) {
      if (selectedYear === "") {
        resultByYear.push(music);
        continue;
      }

      if (!music.releaseDate) {
        continue;
      }

      const year = Number(music.releaseDate.slice(0, 4));

      if (selectedYear === "before-2000" && year < 2000) {
        resultByYear.push(music);
      } else if (selectedYear === "2000-2010" && year >= 2000 && year <= 2010) {
        resultByYear.push(music);
      } else if (selectedYear === "after-2010" && year > 2010) {
        resultByYear.push(music);
      }
    }
    return resultByYear;
  }

  //Tri alhabétique
  function sortByTitle(musics) {
    const resultBySort = [];
    musics.forEach(function (music) {
      resultBySort.push(music);
    });

    const sortType = alphabeticalSort.value;

    resultBySort.sort(function (music1, music2) {
      return music1.trackName.localeCompare(music2.trackName);
    });

    if (sortType === "title-desc") {
      resultBySort.reverse();
    }

    return resultBySort;
  }

  function yearAndSort() {
    const byYear = filterByYear(currentMusics);
    const sorted = sortByTitle(byYear);
    displayMusics(sorted);
  }


  //Afficher les hits au chargement de la page pour ne pas avoir un vide
  loadMusics("", "tout");
});