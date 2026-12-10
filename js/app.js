
// ============================================
// MATCHPOINT - MAIN APPLICATION
// Version 1.1 - Match History Integration
// ============================================


// ============================================
// 1. PAGE ELEMENTS
// ============================================

const homePage = document.getElementById("homePage");
const setupPage = document.getElementById("setupPage");
const scoreboardPage = document.getElementById("scoreboardPage");
const historyPage = document.getElementById("historyPage");


// ============================================
// 2. NAVIGATION BUTTONS
// ============================================

const startMatchButton = document.getElementById("startMatch");
const historyButton = document.getElementById("viewHistory");

const backHomeButton = document.getElementById("backHome");
const cancelSetupButton = document.getElementById("cancelSetup");

const historyBackButton = document.getElementById("historyBack");
const emptyStartMatchButton = document.getElementById("emptyStartMatch");

const matchForm = document.getElementById("matchForm");


// ============================================
// 3. PLAYER INPUTS
// ============================================

const player1Input = document.getElementById("player1Name");
const player2Input = document.getElementById("player2Name");


// ============================================
// 4. SCOREBOARD ELEMENTS
// ============================================

const player1Side = document.getElementById("playerOneSide");
const player2Side = document.getElementById("playerTwoSide");

const player1Score = document.getElementById("player1Score");
const player2Score = document.getElementById("player2Score");

const player1Games = document.getElementById("player1Games");
const player2Games = document.getElementById("player2Games");

const player1NameDisplay = document.getElementById("scorePlayer1Name");
const player2NameDisplay = document.getElementById("scorePlayer2Name");

const serving1 = document.getElementById("serving1");
const serving2 = document.getElementById("serving2");

const gameNumberDisplay = document.getElementById("gameNumber");

const winnerOverlay = document.getElementById("winnerOverlay");


// ============================================
// 5. MATCH DATA
// ============================================

let matchConfig = null;

let matchState = null;

let history = [];

// Prevent duplicate saving
let historySaved = false;

// ID of the saved completed match
let savedMatchId = null;


// ============================================
// 6. PAGE NAVIGATION
// ============================================

function showHomePage() {

    homePage.classList.remove("hidden");

    setupPage.classList.add("hidden");

    scoreboardPage.classList.add("hidden");

    historyPage.classList.add("hidden");

}


function showSetupPage() {

    homePage.classList.add("hidden");

    setupPage.classList.remove("hidden");

    scoreboardPage.classList.add("hidden");

    historyPage.classList.add("hidden");

}


function showScoreboardPage() {

    homePage.classList.add("hidden");

    setupPage.classList.add("hidden");

    scoreboardPage.classList.remove("hidden");

    historyPage.classList.add("hidden");

}


function showHistoryPage() {

    homePage.classList.add("hidden");

    setupPage.classList.add("hidden");

    scoreboardPage.classList.add("hidden");

    historyPage.classList.remove("hidden");

    // Load and display saved matches
    HistoryManager.render();

}


// ============================================
// 7. NAVIGATION EVENTS
// ============================================

// Home -> Match Setup

startMatchButton.addEventListener("click", () => {

    showSetupPage();

});


// Setup -> Home

backHomeButton.addEventListener("click", showHomePage);

cancelSetupButton.addEventListener("click", showHomePage);


// Home -> Match History

historyButton.addEventListener("click", showHistoryPage);


// History -> Home

historyBackButton.addEventListener("click", showHomePage);


// Empty History -> Match Setup

emptyStartMatchButton.addEventListener("click", showSetupPage);


// ============================================
// 8. MATCH FORMAT SELECTION
// ============================================

const formatCards = document.querySelectorAll(".format-card");

formatCards.forEach(card => {

    card.addEventListener("click", () => {

        formatCards.forEach(item => {

            item.classList.remove("selected");

        });

        card.classList.add("selected");

    });

});


// ============================================
// 9. CREATE NEW MATCH
// ============================================

function createMatch(config) {

    matchConfig = config;

    matchState = {

        points: [0, 0],

        games: [0, 0],

        gameNumber: 1,

        firstServer: 0,

        server: 0,

        finished: false,

        winner: null

    };


    // Reset Undo history

    history = [];


    // Reset saved match information

    historySaved = false;

    savedMatchId = null;


    // Hide winner screen

    winnerOverlay.classList.add("hidden");


    // Save current match configuration

    sessionStorage.setItem(
        "currentMatch",
        JSON.stringify(matchConfig)
    );


    // Update scoreboard

    renderScoreboard();


    // Open scoreboard

    showScoreboardPage();

}


// ============================================
// 10. START MATCH FORM
// ============================================

matchForm.addEventListener("submit", event => {

    event.preventDefault();


    const name1 = player1Input.value.trim();

    const name2 = player2Input.value.trim();


    const selectedFormat = document.querySelector(
        'input[name="matchFormat"]:checked'
    );


    // Validate player names

    if (!name1 || !name2) {

        alert("Please enter both player names.");

        return;

    }


    // Validate different names

    if (name1.toLowerCase() === name2.toLowerCase()) {

        alert("Please enter two different player names.");

        return;

    }


    // Validate match format

    if (!selectedFormat) {

        alert("Please select a match format.");

        return;

    }


    const format = Number(selectedFormat.value);


    // Create match configuration

    const config = {

        player1: name1,

        player2: name2,

        bestOf: format,

        gamesToWin: Math.ceil(format / 2),

        createdAt: new Date().toISOString()

    };


    createMatch(config);

});


// ============================================
// 11. SAVE STATE FOR UNDO
// ============================================

function saveHistory() {

    history.push(

        JSON.stringify(matchState)

    );

}


// ============================================
// 12. CALCULATE SERVER
// ============================================

function calculateServer() {

    const totalPoints =

        matchState.points[0] + matchState.points[1];


    let serviceChanges;


    // Before 10 - 10:
    // Change service every two points

    if (totalPoints < 20) {

        serviceChanges = Math.floor(totalPoints / 2);

    }


    // At 10 - 10 and after:
    // Change service every one point

    else {

        serviceChanges = 10 + (totalPoints - 20);

    }


    return (

        matchState.firstServer + serviceChanges

    ) % 2;

}


// ============================================
// 13. CHECK GAME WINNER
// ============================================

function getGameWinner() {

    const p1 = matchState.points[0];

    const p2 = matchState.points[1];


    // A player must reach at least 11 points
    // and lead by at least two points

    if (

        Math.max(p1, p2) >= 11 &&

        Math.abs(p1 - p2) >= 2

    ) {

        return p1 > p2 ? 0 : 1;

    }


    return null;

}


// ============================================
// 14. ADD POINT
// ============================================

function addPoint(playerIndex) {

    if (!matchState || matchState.finished) {

        return;

    }


    // Save current state before modification

    saveHistory();


    // Add one point

    matchState.points[playerIndex]++;


    // Check if a game has ended

    const gameWinner = getGameWinner();


    if (gameWinner !== null) {


        // Add one game to the winner

        matchState.games[gameWinner]++;


        // Check if the match has ended

        if (

            matchState.games[gameWinner] >=

            matchConfig.gamesToWin

        ) {


            matchState.finished = true;

            matchState.winner = gameWinner;


        } else {


            // Start next game

            matchState.gameNumber++;


            // Reset game points

            matchState.points = [0, 0];


            // Alternate first server

            matchState.firstServer =

                1 - matchState.firstServer;


            matchState.server =

                matchState.firstServer;

        }

    } else {


        // Update current server

        matchState.server = calculateServer();

    }


    // Update scoreboard

    renderScoreboard();


    // Handle match completion

    if (matchState.finished) {

        showWinner();

    }

}


// ============================================
// 15. RENDER SCOREBOARD
// ============================================

function renderScoreboard() {

    if (!matchConfig || !matchState) {

        return;

    }


    // Player names

    player1NameDisplay.textContent =

        matchConfig.player1;

    player2NameDisplay.textContent =

        matchConfig.player2;


    // Current points

    player1Score.textContent =

        matchState.points[0];

    player2Score.textContent =

        matchState.points[1];


    // Games won

    player1Games.textContent =

        matchState.games[0];

    player2Games.textContent =

        matchState.games[1];


    // Current game number

    gameNumberDisplay.textContent =

        `GAME ${matchState.gameNumber}`;


    // Serving indicator

    serving1.classList.toggle(

        "hidden",

        matchState.server !== 0

    );


    serving2.classList.toggle(

        "hidden",

        matchState.server !== 1

    );

}


// ============================================
// 16. UNDO POINT
// ============================================

function undoPoint() {

    if (!matchState || history.length === 0) {

        return;

    }


    // Check whether we are undoing a completed match

    const wasFinished = matchState.finished;


    // Restore previous state

    matchState = JSON.parse(

        history.pop()

    );


    // If the completed match is being undone,
    // remove its saved result from LocalStorage

    if (wasFinished && historySaved && savedMatchId) {

        const deleted = MatchStorage.deleteMatch(savedMatchId);


        if (!deleted) {

            alert(
                "Could not remove the completed result from history."
            );

        } else {

            historySaved = false;

            savedMatchId = null;

        }

    }


    // Hide winner overlay

    winnerOverlay.classList.add("hidden");


    // Refresh scoreboard

    renderScoreboard();

}


// ============================================
// 17. SHOW MATCH WINNER & SAVE RESULT
// ============================================

function showWinner() {

    const winnerName =

        matchState.winner === 0

            ? matchConfig.player1

            : matchConfig.player2;


    // Save completed match only once

    if (!historySaved) {


        const completedMatch = {

            id: crypto.randomUUID
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random()}`,

            player1: matchConfig.player1,

            player2: matchConfig.player2,

            bestOf: matchConfig.bestOf,

            games: [...matchState.games],

            winnerIndex: matchState.winner,

            winnerName: winnerName,

            completedAt: new Date().toISOString()

        };


        // Save to LocalStorage

        const saved = MatchStorage.addMatch(completedMatch);


        if (saved) {

            historySaved = true;

            savedMatchId = completedMatch.id;

        } else {

            alert(
                "The match finished, but its result could not be saved."
            );

        }

    }


    // Display winner information

    document.getElementById("winnerName").textContent =

        `${winnerName} WINS!`;


    document.getElementById("winnerDetails").textContent =

        `Final score: ${matchState.games[0]} - ${matchState.games[1]}`;


    winnerOverlay.classList.remove("hidden");

}


// ============================================
// 18. SCOREBOARD EVENTS
// ============================================

// Player 1 scores

player1Side.addEventListener("click", () => {

    addPoint(0);

});


// Player 2 scores

player2Side.addEventListener("click", () => {

    addPoint(1);

});


// Undo button

document.getElementById("undoPoint")

    .addEventListener("click", undoPoint);


// ============================================
// 19. MATCH CONTROLS
// ============================================


// Exit current match

document.getElementById("exitMatch")

    .addEventListener("click", () => {

        if (confirm("Exit this match?")) {

            winnerOverlay.classList.add("hidden");

            showSetupPage();

        }

    });


// Start new match

document.getElementById("restartMatch")

    .addEventListener("click", () => {

        if (confirm("Start a new match?")) {

            winnerOverlay.classList.add("hidden");

            showSetupPage();

        }

    });


// Play again with same configuration

document.getElementById("playAgain")

    .addEventListener("click", () => {

        if (matchConfig) {

            createMatch(matchConfig);

        }

    });


// Return to home after match completion

document.getElementById("backToHome")

    .addEventListener("click", () => {

        winnerOverlay.classList.add("hidden");

        showHomePage();

    });


// ============================================
// 20. FULLSCREEN
// ============================================

document.getElementById("fullscreenButton")

    .addEventListener("click", async () => {

        try {

            if (!document.fullscreenElement) {

                await document.documentElement.requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            console.error("Fullscreen error:", error);

        }

    });


// ============================================
// 21. KEYBOARD SHORTCUTS
// ============================================

document.addEventListener("keydown", event => {


    // Only work while scoreboard is active

    if (

        !matchState ||

        scoreboardPage.classList.contains("hidden")

    ) {

        return;

    }


    // Left arrow: Player 1

    if (event.key === "ArrowLeft") {

        addPoint(0);

    }


    // Right arrow: Player 2

    if (event.key === "ArrowRight") {

        addPoint(1);

    }


    // Z: Undo

    if (event.key.toLowerCase() === "z") {

        undoPoint();

    }

});


// ============================================
// 22. INITIAL APPLICATION STATE
// ============================================

// Start with Home Page visible

showHomePage();

console.log("MatchPoint application initialized successfully.");
