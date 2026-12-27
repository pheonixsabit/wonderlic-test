# Wonderlic Practice Test

A Wonderlic-style cognitive ability practice test web app designed around 4-option multiple-choice questions and a timed 50-question exam format.

- **Live site (GitHub Pages):** https://pheonixsabit.github.io/wonderlic-test/
- **Repository:** https://github.com/pheonixsabit/wonderlic-test

## Privacy & Database Architecture

The master 1,000-question database is kept strictly local and is **never committed to GitHub**.

- `data/` is reserved for the local master database and is excluded via `.gitignore` (except `data/README.md`).
- Secret files (`.env*`, Firebase Admin SDK credentials, and service account keys) are also gitignored.
- Practice exam questions will be loaded at runtime from a free-tier backend (such as Firebase Firestore on the Spark plan) so the full question bank never enters Git history.

## Repository Structure

```text
.
├── .github/workflows/pages.yml   # GitHub Pages deployment workflow
├── data/README.md                # Placeholder; local DB files are gitignored
├── public/
│   ├── .nojekyll                 # Disable Jekyll processing on GitHub Pages
│   └── index.html                # Static site starter page
├── .gitignore                    # Blocks master DB files, secrets, and local logs
└── README.md
```

## Deployment

Pushes to `main` trigger the `Deploy to GitHub Pages` GitHub Actions workflow, which publishes the static contents of `./public` to GitHub Pages.
