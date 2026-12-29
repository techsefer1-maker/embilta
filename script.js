
const startButton = document.querySelector("#startButton");

startButton.addEventListener("click", function () {
    document.querySelector("#start").scrollIntoView({
        behavior: "smooth"
    });
});
