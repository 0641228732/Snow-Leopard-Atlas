
document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // Search Interface
    // =========================

    const searchBox = document.createElement("div");

    searchBox.className = "search-container";
    searchBox.hidden = true;

    searchBox.innerHTML = `
        <input
            type="search"
            id="site-search"
            placeholder="Search this page..."
            aria-label="Search this page"
            autocomplete="off"
        >

        <span class="search-count" id="search-count" aria-live="polite">
            0 / 0
        </span>

        <button type="button" id="search-next"
            aria-label="Next result">↓</button>

        <button type="button" id="search-close"
            aria-label="Close search">×</button>
    `;

    document.body.appendChild(searchBox);

    const searchInput = searchBox.querySelector("#site-search");
    const searchCount = searchBox.querySelector("#search-count");
    const nextButton = searchBox.querySelector("#search-next");
    const closeButton = searchBox.querySelector("#search-close");

    let matches = [];
    let currentIndex = -1;

    // =========================
    // Clear Previous Highlights
    // =========================

    function clearHighlights() {

        searchBox.hidden = false;

        searchBox.querySelectorAll(".search-highlight");

        document.querySelectorAll(".search-highlight").forEach(mark => {
            mark.replaceWith(document.createTextNode(mark.textContent));
        });

        document.body.normalize();

        matches = [];
        currentIndex = -1;

        searchCount.textContent = "0 / 0";
    }

    // =========================
    // Search and Highlight Text
    // =========================

    function performSearch(query) {

        clearHighlights();

        if (!query) return;

        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {

                    const parent = node.parentElement;

                    if (!parent || !node.nodeValue.trim()) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    if (
                        parent.closest(
                            "script, style, noscript, input, textarea, select, button, mark, .search-container, [contenteditable='true']"
                        )
                    ) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        const textNodes = [];

        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }

        const escapedQuery = query.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const regex = new RegExp(escapedQuery, "gi");

        textNodes.forEach(node => {

            const text = node.nodeValue;
            const fragment = document.createDocumentFragment();

            let lastIndex = 0;
            let match;
            let hasMatch = false;

            regex.lastIndex = 0;

            while ((match = regex.exec(text)) !== null) {

                hasMatch = true;

                fragment.appendChild(
                    document.createTextNode(
                        text.slice(lastIndex, match.index)
                    )
                );

                const mark = document.createElement("mark");

                mark.className = "search-highlight";
                mark.textContent = match[0];

                fragment.appendChild(mark);

                matches.push(mark);

                lastIndex = match.index + match[0].length;
            }

            if (hasMatch) {

                fragment.appendChild(
                    document.createTextNode(text.slice(lastIndex))
                );

                node.replaceWith(fragment);
            }
        });

        if (matches.length > 0) {

            currentIndex = 0;

            updateCurrentMatch();

        } else {

            searchCount.textContent = "0 / 0";
        }
    }

    // =========================
    // Update Current Result
    // =========================

    function updateCurrentMatch() {

        matches.forEach((mark, index) => {
            mark.classList.toggle("current", index === currentIndex);
        });

        if (currentIndex < 0 || matches.length === 0) return;

        const currentMatch = matches[currentIndex];

        currentMatch.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        searchCount.textContent =
            `${currentIndex + 1} / ${matches.length}`;
    }

    // =========================
    // Navigate Search Results
    // =========================

    function moveToNext() {

        if (!matches.length) return;

        currentIndex = (currentIndex + 1) % matches.length;

        updateCurrentMatch();
    }

    function moveToPrevious() {

        if (!matches.length) return;

        currentIndex =
            (currentIndex - 1 + matches.length) % matches.length;

        updateCurrentMatch();
    }

    // =========================
    // Open Search
    // =========================

    function openSearch() {

        searchBox.hidden = false;

        searchInput.focus();
        searchInput.select();
    }

    // =========================
    // Close Search
    // =========================

    function closeSearch() {

        searchInput.value = "";

        clearHighlights();

        searchBox.hidden = true;

        searchInput.blur();
    }

    // =========================
    // Search While Typing
    // =========================

    searchInput.addEventListener("input", () => {
        performSearch(searchInput.value.trim());
    });

    // =========================
    // Keyboard Navigation
    // =========================

    searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            event.preventDefault();

            if (event.shiftKey) {
                moveToPrevious();
            } else {
                moveToNext();
            }
        }

        if (event.key === "Escape") {
            closeSearch();
        }
    });

    // =========================
    // Button Events
    // =========================

    nextButton.addEventListener("click", moveToNext);

    closeButton.addEventListener("click", closeSearch);

    // =========================
    // Ctrl + F / Cmd + F
    // =========================

    document.addEventListener("keydown", event => {

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "f"
        ) {

            event.preventDefault();

            openSearch();
        }
    });

});
