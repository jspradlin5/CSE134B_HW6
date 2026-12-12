
/*
Name: Jude Spradlin
Course: CSE 134B
Homework 6 - Part 3
*/

class GitHubPanel extends HTMLElement {

    constructor() {
        super();

        this.apiURL =
            "https://api.github.com/users/jspradlin5/repos" +
            "?sort=updated&direction=desc&per_page=10";

        this.repositories = [];
        this.loading = false;
    }

    // Watch the compact attribute.
    static get observedAttributes() {
        return ["compact"];
    }

    // Build the component interface.
    connectedCallback() {
        if (this.panel) {
            return;
        }

        this.panel = document.createElement("div");
        this.panel.className = "github-card";

        this.heading = document.createElement("h3");
        this.heading.textContent = "Recent Public Repositories";

        this.description = document.createElement("p");
        this.description.textContent =
            "Retrieve current repository information directly from GitHub.";

        this.loadButton = document.createElement("button");
        this.loadButton.type = "button";
        this.loadButton.textContent = "Load Repositories";

        this.status = document.createElement("p");
        this.status.className = "github-status";
        this.status.setAttribute("role", "status");
        this.status.textContent =
            "Click Load Repositories to get started.";

        this.results = document.createElement("div");
        this.results.className = "github-results";

        this.panel.appendChild(this.heading);
        this.panel.appendChild(this.description);
        this.panel.appendChild(this.loadButton);
        this.panel.appendChild(this.status);
        this.panel.appendChild(this.results);

        this.appendChild(this.panel);

        this.loadButton.addEventListener("click", () => {
            this.loadRepositories();
        });

        this.updateMode();
    }

    // Validate repository data before displaying it.
    isValidRepository(repo) {
        if (
            typeof repo?.name !== "string" ||
            typeof repo.html_url !== "string" ||
            !(repo.description === null ||
              typeof repo.description === "string") ||
            !(repo.language === null ||
              typeof repo.language === "string")
        ) {
            return false;
        }

        try {
            const url = new URL(repo.html_url);

            return url.protocol === "https:" &&
                   url.hostname === "github.com";

        } catch (error) {
            return false;
        }
    }

    // Retrieve live repository data.
    async loadRepositories() {
        if (this.loading) {
            return;
        }

        this.loading = true;
        this.loadButton.setAttribute("aria-disabled", "true");
        this.loadButton.textContent = "Loading...";

        this.status.textContent = "Loading GitHub repositories...";
        this.status.classList.remove(
            "github-error", "github-success"
        );

        try {
            const response = await fetch(this.apiURL, {
                method: "GET",
                cache: "no-store",
                headers: {
                    "Accept": "application/vnd.github+json"
                }
            });

            // Check the HTTP response.
            if (!response.ok) {
                throw new Error("HTTP status " + response.status);
            }

            const data = await response.json();

            // Validate the response structure.
            if (!Array.isArray(data)) {
                throw new Error("Invalid repository response.");
            }

            if (!data.every(repo => this.isValidRepository(repo))) {
                throw new Error("Invalid repository data.");
            }

            this.repositories = data;

            // Update the DOM without reloading.
            this.renderRepositories();

            this.status.textContent =
                this.repositories.length === 0
                    ? "No public repositories found."
                    : "Successfully loaded " +
                      this.repositories.length +
                      " repositories.";

            this.status.classList.add("github-success");

        } catch (error) {
            // Preserve previously loaded repositories.
            this.status.textContent =
                "Could not load repositories. " +
                "Previously loaded results, if any, may be outdated. " +
                "Please try again.";

            this.status.classList.add("github-error");

            console.error("GitHub request failed:", error);

        } finally {
            this.loading = false;

            this.loadButton.removeAttribute("aria-disabled");

            this.loadButton.textContent =
                "Refresh Repositories";
        }
    }

    // Create repository cards using DOM methods.
    renderRepositories() {
        this.results.replaceChildren();

        for (const repo of this.repositories) {

            const card = document.createElement("article");
            card.className = "repository-card";

            const heading = document.createElement("h4");

            const link = document.createElement("a");
            link.href = repo.html_url;
            link.textContent = repo.name;

            heading.appendChild(link);

            const language = document.createElement("p");
            language.textContent =
                "Primary language: " +
                (repo.language || "Not specified");

            const description = document.createElement("p");
            description.className = "repository-description";

            description.textContent =
                repo.description || "No description provided.";

            card.appendChild(heading);
            card.appendChild(language);
            card.appendChild(description);

            this.results.appendChild(card);
        }

        this.updateMode();
    }

    // Respond to changes in the observed attribute.
    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "compact" && oldValue !== newValue) {
            this.updateMode();
        }
    }

    // Update compact or expanded appearance.
    updateMode() {
        if (!this.panel) {
            return;
        }

        const compact = this.hasAttribute("compact");

        this.description.hidden = compact;

        this.panel.classList.toggle("compact-mode", compact);

        const descriptions = this.results.querySelectorAll(
            ".repository-description"
        );

        descriptions.forEach(description => {
            description.hidden = compact;
        });
    }
}

// Register the custom element.
customElements.define("github-panel", GitHubPanel);

// External component control.
const githubPanel =
    document.querySelector("#github-repositories");

const repoModeToggle =
    document.querySelector("#repo-mode-toggle");

const repoStorageKey = "hw6-github-panel-mode";

if (githubPanel && repoModeToggle) {

    function applyRepoMode(mode) {
        const compact = mode === "compact";

        githubPanel.toggleAttribute("compact", compact);

        repoModeToggle.textContent = compact
            ? "Switch to Expanded Mode"
            : "Switch to Compact Mode";
    }

    let savedMode = "expanded";

    // Restore the saved preference.
    try {
        const storedMode =
            localStorage.getItem(repoStorageKey);

        if (
            storedMode === "compact" ||
            storedMode === "expanded"
        ) {
            savedMode = storedMode;
        }

    } catch (error) {
        console.warn("Could not read repository preference.");
    }

    applyRepoMode(savedMode);

    repoModeToggle.addEventListener("click", () => {

        const newMode = githubPanel.hasAttribute("compact")
            ? "expanded"
            : "compact";

        // Apply the preference immediately.
        applyRepoMode(newMode);

        // Save the preference when storage is available.
        try {
            localStorage.setItem(repoStorageKey, newMode);

        } catch (error) {
            console.warn("Could not save repository preference.");
        }
    });

    repoModeToggle.hidden = false;
}
