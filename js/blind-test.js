document.addEventListener("DOMContentLoaded", () => {
    const screen1 = document.getElementById("screen-1");
    const screen2 = document.getElementById("screen-2");
    const screen3 = document.getElementById("screen-3");

    const genreButtons = document.querySelectorAll(".genre-btn");
    const startBtn = document.getElementById("start-btn");

    const questionCounter = document.getElementById("question-counter");
    const scoreCounter = document.getElementById("score-counter");
    const listenBtn = document.getElementById("listen-btn");
    const boxPropositions = document.getElementById("box-propositions");
    const nextBtn = document.getElementById("next-btn");
    const finalScore = document.getElementById("final-score");
    const finalGenre = document.getElementById("final-genre"); 
    const audio = new Audio();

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
        startBtn.textContent = "Chargement...";

        // Je récupère les 50 musiques brutes
        const musics = await getMusics(selectedGenre);
        // Je nettoie les musiques
        const cleanedMusics = cleanMusics(musics);

        // On remet le bouton normal apres le chargement
        startBtn.disabled = false;
        startBtn.textContent = "JOUER";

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
        // Musique à deviner à chaque question
        const musicGuessing = questions[currentQuestion];

        // Compteurs
        questionCounter.textContent = `Question ${currentQuestion + 1} / ${totalQuestions}`;
        scoreCounter.textContent = `Score ${score} / ${totalQuestions}`;

        // Chaque question -> màj des éléments
        boxPropositions.textContent = "";
        nextBtn.classList.add("hidden");
        listenBtn.textContent = "▶ Écouter";
        audio.src = musicGuessing.previewUrl;

        // Tableau des mauvaises réponses
        let wrongChoices = [];
        const mixedReserve = mix(musicsReserve);

        // 3 mauvaises réponses dans la réserve de musiques
        for (const other of mixedReserve) {
            if (wrongChoices.length === 3) {
                break;
            }
            // Si ce n'est pas la musique à deviner, on ajoute dans le tableau
            if (other.trackName !== musicGuessing.trackName) {
                wrongChoices.push(other);
            }
        }

        // Les 4 propositions mélangées
        const propositions = mix([musicGuessing, ...wrongChoices]);
        const letters = ["A", "B", "C", "D"];

        // Je crée les 4 boutons de propositions
        for (let i = 0; i < propositions.length; i++) {
            const proposition = propositions[i];

            let right = "false";
            if (proposition.trackName === musicGuessing.trackName) {
                right = "true";
            }

            boxPropositions.innerHTML += `
                <button type="button" class="proposition-btn" data-right="${right}">
                    ${letters[i]}. ${proposition.trackName}
                </button>
            `;
        }

        const propositionBtns = boxPropositions.querySelectorAll(".proposition-btn");
        for (const btn of propositionBtns) {
            btn.addEventListener("click", () => {
                checkAnswer(btn);
            });
        }
    }


    // Vérification
    function checkAnswer(clickedBtn) {
        const allBtns = boxPropositions.querySelectorAll(".proposition-btn");

        for (const btn of allBtns) {
            btn.disabled = true;

            if (btn.dataset.right === "true") {
                btn.classList.add("right");
            } else if (btn === clickedBtn) {
                btn.classList.add("false");
            }
        }

        if (clickedBtn.dataset.right === "true") {
            score++;
            scoreCounter.textContent = `Score ${score} / ${totalQuestions}`;
        }
        nextBtn.classList.remove("hidden");
    }


    // Audio
    listenBtn.addEventListener("click", () => {
        if (audio.paused) {
            audio.play();
            listenBtn.textContent = "⏸ Pause";
        } else {
            audio.pause();
            listenBtn.textContent = "▶ Écouter";
        }
    });

    audio.addEventListener("ended", () => {
        listenBtn.textContent = "▶ Écouter";
    });


    // Suivant
    nextBtn.addEventListener("click", () => {
        currentQuestion++;

        if (currentQuestion < totalQuestions) {
            showQuestion();
        } else {
            endGame();
        }
    });


    // --- Ecran 3 ---
    function endGame() {
        audio.pause();

        finalScore.textContent = `${score}/${totalQuestions}`;
        finalGenre.textContent = `Thème : ${selectedGenreLabel}`;

        showScreen(screen3);
    }
});