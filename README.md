# Task Tide

A simple todo list app built with plain HTML, CSS, and JavaScript using a Web Component (`<todo-app>`).  
No bundler, no framework, no build step.

## Run locally

Because the app uses ES modules, serve it with any static server:

```bash
npx serve .
```

Then open the printed local URL in your browser.

## Deploy to GitHub Pages

1. Push these files to a GitHub repository.
2. In GitHub, open `Settings` -> `Pages`.
3. Under `Build and deployment`, choose:
   - `Source`: `Deploy from a branch`
   - `Branch`: `main` (or your default branch), folder `/ (root)`
4. Save and wait for GitHub to publish.

Your app will be available at:

`https://<your-username>.github.io/<your-repo>/`

## Features

- Add tasks
- Mark tasks complete/incomplete
- Delete tasks
- Filter by all/active/completed
- Clear all completed tasks
- Persist tasks in `localStorage`
