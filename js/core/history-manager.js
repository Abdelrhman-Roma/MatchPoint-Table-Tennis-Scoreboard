
// ========================================
// MATCHPOINT - HISTORY MANAGER
// ========================================

const HistoryManager = (() => {

    const list = document.getElementById("historyList");
    const emptyState = document.getElementById("emptyHistory");

    const totalMatches = document.getElementById("totalMatches");
    const uniquePlayers = document.getElementById("uniquePlayers");
    const mostWins = document.getElementById("mostWins");

    const historyCount = document.getElementById("historyCount");
    const searchInput = document.getElementById("historySearch");


    // CALCULATE STATISTICS
    function calculateStatistics(matches) {

        const wins = {};
        const players = new Set();

        matches.forEach(match => {

            players.add(match.player1);
            players.add(match.player2);

            wins[match.winnerName] =
                (wins[match.winnerName] || 0) + 1;

        });

        let leadingPlayer = "—";
        let highestWins = 0;

        Object.entries(wins).forEach(([name, count]) => {

            if (count > highestWins) {

                highestWins = count;
                leadingPlayer = name;

            } else if (count === highestWins) {

                leadingPlayer = "Tie";

            }

        });

        return {

            total: matches.length,

            players: players.size,

            leadingPlayer

        };

    }


    // UPDATE STATISTICS
    function renderStatistics(matches) {

        const stats = calculateStatistics(matches);

        totalMatches.textContent = stats.total;

        uniquePlayers.textContent = stats.players;

        mostWins.textContent = stats.leadingPlayer;

    }


    // FORMAT DATE
    function formatDate(dateString) {

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleString(undefined, {

            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"

        });

    }


    // CREATE MATCH CARD
    function createMatchCard(match) {

        const card = document.createElement("article");

        card.className = "history-match-card";

        const top = document.createElement("div");
        top.className = "history-match-top";

        const title = document.createElement("h3");

        title.textContent =
            `${match.player1} vs ${match.player2}`;

        const status = document.createElement("span");

        status.className = "completed-label";
        status.textContent = "COMPLETED";

        top.append(title, status);


        const result = document.createElement("div");

        result.className = "history-match-result";

        const score = document.createElement("div");

        score.className = "history-match-score";

        score.textContent =
            `${match.games[0]} : ${match.games[1]}`;


        const info = document.createElement("div");

        info.className = "history-match-info";

        const date = document.createElement("div");

        date.textContent = formatDate(match.completedAt);

        const format = document.createElement("div");

        format.textContent = `Best of ${match.bestOf}`;

        const winner = document.createElement("div");

        winner.textContent = `Winner: ${match.winnerName}`;

        info.append(date, format, winner);

        result.append(score, info);


        const actions = document.createElement("div");

        actions.className = "history-match-actions";

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-match-btn";

        deleteButton.textContent = "🗑 Delete Match";

        deleteButton.dataset.id = match.id;

        actions.append(deleteButton);

        card.append(top, result, actions);

        return card;

    }


    // RENDER HISTORY
    function render(searchTerm = "") {

        const matches = MatchStorage.getMatches();

        renderStatistics(matches);

        const query = searchTerm.trim().toLowerCase();

        const filteredMatches = matches.filter(match => {

            return (
                match.player1.toLowerCase().includes(query) ||
                match.player2.toLowerCase().includes(query) ||
                match.winnerName.toLowerCase().includes(query)
            );

        });


        historyCount.textContent =
            `${matches.length} completed matches`;


        list.replaceChildren();

        emptyState.classList.toggle(
            "hidden",
            filteredMatches.length !== 0
        );


        if (filteredMatches.length === 0) {

            const title = emptyState.querySelector("h3");
            const description = emptyState.querySelector("p");

            if (matches.length === 0) {

                title.textContent = "No Matches Yet";

                description.textContent =
                    "Your completed matches will appear here.";

            } else {

                title.textContent = "No Results Found";

                description.textContent =
                    "Try searching with another player name.";

            }

            return;

        }


        filteredMatches.forEach(match => {

            list.appendChild(createMatchCard(match));

        });

    }


    // SEARCH
    searchInput.addEventListener("input", () => {

        render(searchInput.value);

    });


    // DELETE MATCH
    list.addEventListener("click", event => {

        const button = event.target.closest(".delete-match-btn");

        if (!button) return;

        const id = button.dataset.id;

        if (!confirm("Delete this match from history?")) {
            return;
        }

        const success = MatchStorage.deleteMatch(id);

        if (!success) {
            alert("Could not delete the match.");
            return;
        }

        render(searchInput.value);

    });


    // CLEAR HISTORY
    document.getElementById("clearHistory")
        .addEventListener("click", () => {

            const matches = MatchStorage.getMatches();

            if (matches.length === 0) return;

            if (!confirm("Are you sure you want to delete ALL match history?")) {
                return;
            }

            const success = MatchStorage.clearHistory();

            if (!success) {
                alert("Could not clear match history.");
                return;
            }

            searchInput.value = "";

            render();

        });


    return {

        render

    };

})();
