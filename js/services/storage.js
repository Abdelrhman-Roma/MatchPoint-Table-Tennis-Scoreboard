
// ========================================
// MATCHPOINT - LOCAL STORAGE SERVICE
// ========================================

const MatchStorage = (() => {

    const STORAGE_KEY = "matchPoint_history";

    // GET ALL MATCHES
    function getMatches() {

        try {

            const data = localStorage.getItem(STORAGE_KEY);

            if (!data) return [];

            const matches = JSON.parse(data);

            return Array.isArray(matches) ? matches : [];

        } catch (error) {

            console.error("Could not read match history:", error);

            return [];

        }

    }


    // SAVE ALL MATCHES
    function saveMatches(matches) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(matches)
            );

            return true;

        } catch (error) {

            console.error("Could not save match history:", error);

            return false;

        }

    }


    // ADD NEW COMPLETED MATCH
    function addMatch(match) {

        const matches = getMatches();

        matches.unshift(match);

        return saveMatches(matches);

    }


    // DELETE ONE MATCH
    function deleteMatch(id) {

        const matches = getMatches();

        const updatedMatches = matches.filter(
            match => match.id !== id
        );

        return saveMatches(updatedMatches);

    }


    // DELETE ALL MATCHES
    function clearHistory() {

        return saveMatches([]);

    }


    return {

        getMatches,
        saveMatches,
        addMatch,
        deleteMatch,
        clearHistory

    };

})();
