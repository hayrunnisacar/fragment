document.addEventListener("DOMContentLoaded", () => {
    const screen1 = document.getElementById("screen-1");
    const screen2 = document.getElementById("screen-2");
    const screen3 = document.getElementById("screen-3");

    const genreButtons = document.querySelectorAll(".genre-btn");
    const startBtn = document.getElementById("start-btn");

    let selectedGenre = null;
    let selectedGenreLabel = null;

    //L'utilisateur doit choisir un genre pour jouer
    startBtn.disabled = true;

    function showScreen(screenToShow) {
        screen1.classList.add("hidden");
        screen2.classList.add("hidden");
        screen3.classList.add("hidden");

        //J'affiche l'écran choisi
        screenToShow.classList.remove("hidden");
    }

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

    //Passage à l'écran 2
    startBtn.addEventListener("click", () => {
        if (!selectedGenre) {
            return;
        }
        showScreen(screen2);
        // API + questions
    });
});