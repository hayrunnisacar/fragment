document.addEventListener("DOMContentLoaded", () => {
    const screen1 = document.getElementById("screen-1");
    const screen2 = document.getElementById("screen-2");
    const screen3 = document.getElementById("screen-3");

    const genreButtons = document.querySelectorAll(".genre-btn");
    const startBtn = document.getElementById("start-btn");

    const totalQuestions = 10;

    let selectedGenre = null;
    let selectedGenreLabel = null;

    // elements de la partie
    let questions = [];
    let musicsReserve = [];
    let currentQuestion = 0;
    let score = 0;

    //L'utilisateur doit choisir un genre pour jouer
    startBtn.disabled = true;


    //Gestion des écrans
    function showScreen(screenToShow) {
        screen1.classList.add("hidden");
        screen2.classList.add("hidden");
        screen3.classList.add("hidden");

        //J'affiche l'écran choisi
        screenToShow.classList.remove("hidden");
    }


    // Je mélange le tableau de musiques pour les questions
    function mix(musics) {
        //Je copie le tableau pour ne pas modifier l'original
        const copy = musics.slice();
        copy.sort(() => Math.random() - 0.5);
        return copy;
    }


    // Appel API
    async function getMusics(term) {
        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=fr&entity=song&limit=50`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Erreur : ${response.status}`);
            }
            const data = await response.json();
            return data.results;
        } catch (error) {
            return [];
        }
    }


    // Musique avec extrait et pas de doublons
    function cleanMusics(musics) {
        const result = [];
        const titlesSeen = [];

        for (const music of musics) {
            // Pas d'extrait
            if (!music.previewUrl) {
                continue;
            }

            // Doublon
            const title = music.trackName.toLowerCase();
            if (titlesSeen.includes(title)) {
                continue;
            }

            // Musique valide -> je note son titre et je la garde
            titlesSeen.push(title);
            result.push(music);
        }
        return result;
    }


    //--- Ecran 1 ---
    // Choix du genre
    for (const btn of genreButtons) {
        btn.addEventListener("click", () => {
            for (const otherBtn of genreButtons) {
                otherBtn.classList.remove("active");
            }
            btn.classList.add("active");

            selectedGenre = btn.dataset.genre;
            selectedGenreLabel = btn.textContent;

            startBtn.disabled = false;
        });
    }

    //--- Passage à l'écran 2 ---
    startBtn.addEventListener("click", async() => {
        if (!selectedGenre) {
            return;
        }
        
        // Pendant le chargement, on bloque le bouton
        startBtn.disabled = true;
        startBtn.innerHTML = "Chargement...";

        // Je récupère les 50 musiques brutes
        const musics = await getMusics(selectedGenre);
        // Je nettoie les musiques
        const cleanedMusics = cleanMusics(musics);

        // On remet le bouton normal apres le chargement
        startBtn.disabled = false;
        startBtn.innerHTML = "JOUER";

        // Je prépare la partie
        musicsReserve = cleanedMusics;
        questions = mix(cleanedMusics).slice(0, totalQuestions);
        currentQuestion = 0;
        score = 0;

        showScreen(screen2);
        showQuestion();
    });

    // Les questions
    function showQuestion() {
    }
});