# CSE 134B - Homework 6: Portfolio Capstone

**Student:** Jude Spradlin  
**Course:** CSE 134B  
**Quarter:** Fall 2026

## Project Links

- Repository: https://github.com/jspradlin5/CSE134B_HW6
- Portfolio: https://jude-cse134b-hw6.netlify.app/
- Project collection: https://jude-cse134b-hw6.netlify.app/projects.html
- Web Component: https://jude-cse134b-hw6.netlify.app/projects.html

## Build and Preview Instructions

This portfolio uses Eleventy to generate static HTML pages from Nunjucks templates and JSON data.

**Tested Node.js version:** v22.20.0

Clone the repository and install the dependencies:

```bash
git clone https://github.com/jspradlin5/CSE134B_HW6.git
cd CSE134B_HW6
npm ci
```

Build the website:

```bash
npm run build
```

The generated website is placed in the `_site/` folder.

Start the local development server:

```bash
npm start
```

Open http://localhost:8080/ to preview the portfolio. The `package-lock.json` file records dependency versions so the project can be rebuilt consistently from a fresh checkout.

## Part 1: Static Site Generation and Shared Layout

I migrated my existing portfolio to Eleventy. The Home, About, Projects, Experience, and Contact pages share the same layout, navigation, footer, and stylesheet.

The main shared files are:

- `src/_includes/layout.njk` - Common HTML structure and theme control.
- `src/_includes/nav.njk` - Shared navigation.
- `src/_includes/footer.njk` - Shared footer.
- `src/style.css` - Shared styling and responsive design.
- `src/theme.js` - Light and dark theme switching.
- `eleventy.config.cjs` - Generator configuration and asset copying.

### Shared Layout Rebuild Check

To verify that the shared footer works, edit the text in `src/_includes/footer.njk` and run `npm run build`. Preview the generated pages and confirm that the new footer appears on each page without editing the individual templates.

Pages affected by the shared footer:

- [Home](https://jude-cse134b-hw6.netlify.app/)
- [About](https://jude-cse134b-hw6.netlify.app/about.html)
- [Projects](https://jude-cse134b-hw6.netlify.app/projects.html)
- [Experience](https://jude-cse134b-hw6.netlify.app/experience.html)
- [Contact](https://jude-cse134b-hw6.netlify.app/contact.html)

## Part 2: Generated Project Collection

The project collection uses `src/_data/projects.json` as its single source of content. Each entry contains a slug, title, summary, category, description, technical skills, and learning outcomes.

The `src/projects.njk` template loops through the entries to generate the Projects index. The `src/project-detail.njk` template uses Eleventy pagination to generate an individual page for each entry.

### Collection Rebuild Check

I initially generated pages for the Soccer Prediction Model and Nachos Operating System projects. I then added the CMOS D Flip-Flop Design entry to `projects.json` and rebuilt the website without changing either template. The third project appeared on the index and its individual detail page was generated successfully in the local preview.

- [Projects index](https://jude-cse134b-hw6.netlify.app/projects.html)
- [Soccer Prediction Model](https://jude-cse134b-hw6.netlify.app/projects/soccer-prediction/)
- [Nachos Operating System](https://jude-cse134b-hw6.netlify.app/projects/nachos-operating-system/)
- [CMOS D Flip-Flop Design - newly added entry](https://jude-cse134b-hw6.netlify.app/projects/cmos-d-flip-flop/)

This check demonstrates that adding a new JSON entry is enough to generate both the index listing and a detail page.

## Part 3: GitHub Repository Web Component

The Projects page contains a GitHub Repository Explorer that allows visitors to browse up to ten recently updated public repositories, view their primary languages and descriptions, and follow links to GitHub.

The component is defined in `src/github-panel.js` and registered as the custom element `github-panel`. It uses the GitHub REST API to retrieve live repository data. An external button changes the observed `compact` attribute, and the selected display mode is saved in `localStorage` using the key `hw6-github-panel-mode`.

The component uses CSS custom properties to match the portfolio's light and dark themes. It includes accessible status messages, keyboard controls, error recovery, and a fallback link for visitors who disable JavaScript.

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

My portfolio is designed for recruiters and engineering employers who want to learn about my technical skills, experience, and projects. One task a recruiter might want to complete is finding examples of my programming work and reviewing the associated source code.

Starting from the [homepage](https://jude-cse134b-hw6.netlify.app/), a visitor can select Projects, browse my engineering projects, and open individual project detail pages. On the Projects page, the visitor can also scroll down to Explore My GitHub Repositories and select Load Repositories.

I placed the GitHub component on the Projects page because visitors who are already looking at my technical work may also want to explore my public source code. The component shows repository names, programming languages, descriptions, and direct GitHub links. The compact mode allows visitors to browse the list with less information displayed at once.

The shared layout, navigation, and footer are defined in `src/_includes/layout.njk`, `src/_includes/nav.njk`, and `src/_includes/footer.njk`. The project content is stored in `src/_data/projects.json`. The index and detail templates are `src/projects.njk` and `src/project-detail.njk`. The component's behavior is implemented in `src/github-panel.js`.

At build time, Eleventy combines the shared layout, templates, and project data to generate complete HTML pages in `_site/`. In the browser, JavaScript handles theme switching, component preferences, and live repository requests. The GitHub API request only occurs when the visitor activates the component's request button, rather than during the static build.

### 2. Testing and Failure Recovery

I tested the GitHub Repository Explorer in my local Eleventy preview. When I clicked Load Repositories, the component displayed a loading message before showing the retrieved repositories and a success message. The displayed information included repository names, programming languages, descriptions, and links.

To test failure recovery, I opened Chrome DevTools, selected Offline in the Network panel, and attempted to refresh the repositories. The component displayed an error message explaining that it could not load repositories and that previously loaded results might be outdated. The previous results remained visible, and the request button became available again.

After restoring the connection, I clicked Refresh Repositories without reloading the page. The request succeeded and the component replaced the error message with success feedback.

In `src/github-panel.js`, the `loadRepositories()` method uses `try`, `catch`, and `finally` to handle successful and failed requests. The `catch` block displays an error, while `finally` resets the loading state so the visitor can retry. The `renderRepositories()` method creates the repository cards using DOM methods and `textContent`.

With JavaScript disabled, the static project listings, detail links, and portfolio navigation remain available. The `<noscript>` message and ordinary GitHub link in `src/projects.njk` give visitors an alternative way to browse the repositories.

**Deployed-site verification:** [After deploying, record the actual results of repeating the success, offline, retry, and JavaScript-disabled tests on the live Projects page.]

### 3. Technical Explanation - Option B: Fetch and Error Handling

The `fetch()` function does not automatically reject its promise when a server returns an HTTP error such as 404. A 404 is still an HTTP response received by the browser. Network failures can reject the promise, but HTTP error statuses must be checked separately.

In the `loadRepositories()` method in `src/github-panel.js`, I check the response using:

```javascript
if (!response.ok) {
    throw new Error("HTTP status " + response.status);
}
```

If GitHub returns a 404 or another unsuccessful HTTP status, `response.ok` is false. Throwing an error transfers control to the `catch` block, which displays an error message to the visitor. The `finally` block restores the request button so the visitor can try again.

The component also parses the JSON response and validates the repository fields before displaying them. This prevents unexpected response data from being treated as valid repository information.

### 4. Changed Requirement - Option A: The API Is Frequently Unavailable

If the GitHub API became frequently unavailable, I would add a cache of the most recent successful repository response. This would allow visitors to continue browsing repository information even if a new request failed.

I would modify `src/github-panel.js` to save the validated repository data and the time of the successful request in `localStorage`. When the component loads, it could restore and validate the cached data before displaying it. It would still allow the visitor to request fresh data from GitHub.

If the request succeeds, the component would update the displayed repositories and replace the saved data and timestamp. If the request fails, the component would keep the last successful results and clearly label them as cached, including the time they were last updated. If no cached data is available, it would show an error and direct the visitor to the existing GitHub link. Storage operations would be protected with `try/catch` so that unavailable storage does not break the component.

I would also update `src/style.css` to give cached-data notices a readable appearance in both themes.

The benefit is that the component would remain useful during API outages. The tradeoff is that cached data could become outdated, and maintaining a cache would add more code and storage requirements.

I would test this by loading repositories successfully, switching DevTools to Offline, and refreshing the page. I would check that the cached results and timestamp appear with an outdated-data warning. I would also test an empty cache, invalid cached data, unavailable storage, and a successful online retry to confirm that fresh data replaces the cached results.

### 5. Evaluate an AI Code Review

For maintainability, I separated repeated layout markup into shared templates, stored project entries in a single JSON file, and separated repository validation from the component's rendering logic.

I asked an AI assistant to review the `isValidRepository(repo)` method in `src/github-panel.js`. This method checks the types of the repository fields and verifies that the repository URL uses HTTPS and belongs to github.com before the data is displayed.

#### AI Code Review Screenshot

![AI Code Maintainability Review](src/assets/ai-code-review.png)

#### AI Recommendation and Evaluation

The AI identified the separate `isValidRepository()` method as an existing strength because it keeps validation logic separate from the code that displays repositories. It recommended extracting the URL validation into another helper method named `isValidGitHubUrl(url)`.

I agree with the AI's reasoning because the existing method in `src/github-panel.js` handles both field-type validation and URL validation. The `try/catch` block that creates a `URL` object and checks its protocol and hostname could be separated into a reusable helper.

However, I would keep the current implementation for now. The URL validation is only used in one place, and extracting it would introduce another method without removing any existing duplicated code. I would adopt the recommendation if another part of the portfolio needed to validate GitHub URLs in the future.

Before making that change, I would test a valid HTTPS GitHub URL, an HTTP GitHub URL, a URL belonging to another domain, a malformed URL, and repository objects with missing or incorrectly typed fields. I would compare the validation results before and after the change and confirm that valid API responses still render correctly and invalid data is rejected.

This review helped me recognize that splitting code into smaller methods can improve reuse, but additional abstraction is most useful when it solves an actual maintenance problem.
