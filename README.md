# Wonderlic Practice Test

A free, browser-based Wonderlic cognitive ability practice app featuring timed 50-question exams (12 minutes), instant scoring, and worked study guides.

## Live Pages

- **Practice Test (Full 50 Q · 12:00, Quick Sprint, Category Drill):** https://pheonixsabit.github.io/wonderlic-test/
- **Sample Questions & Worked Answers (10 Examples):** https://pheonixsabit.github.io/wonderlic-test/sample-questions.html
- **Score Chart & Percentiles (0–50):** https://pheonixsabit.github.io/wonderlic-test/wonderlic-score-chart.html
- **Repository:** https://github.com/pheonixsabit/wonderlic-test

## Features

- **Full Test Practice:** 50 multiple-choice questions on a 12-minute countdown timer (14.4 seconds per question) ramping from easier to harder items.
- **Quick Sprint & Category Drill:** 10-question timed warm-ups and untimed category drills with instant explanations across Verbal, Numerical, Logic, Clerical, Spatial, and General categories.
- **1,500-Question Bank:** Rotates fresh questions across retakes with shuffled answer options (keeping fixed pairs like True/False in order).
- **Exam Tools:** Keyboard shortcuts (`1–4` / `A–D`, Arrow keys, `Enter`, `F` to flag), question map, gentle Web Audio timer reminders, projected `/50` score breakdown, answer review filters, and retry missed.
- **Private Local History:** Scores and rotation progress stay inside browser `localStorage` with no account required.
- **Static Study Guides:** Dedicated sample questions and score percentile reference pages with sitemap, Open Graph preview card, and structured data.

## Privacy & Database Architecture

The master question database is kept strictly local and is **never committed to GitHub**.

- `data/` is reserved for the local master database and is excluded via `.gitignore` (except `data/README.md`).
- Secret files (`.env*`, Firebase Admin SDK credentials, and service account keys) are also gitignored.
- Practice exam questions are loaded at runtime from a free-tier backend (Firebase Firestore on the Spark plan) so the full question bank never enters Git history.

## Repository Structure

```text
.
├── .github/workflows/pages.yml      # GitHub Pages deployment workflow
├── data/README.md                   # Placeholder; local DB files are gitignored
├── public/
│   ├── .nojekyll                    # Disable Jekyll processing on GitHub Pages
│   ├── index.html                   # Interactive practice app + FAQ & study overview
│   ├── sample-questions.html        # 10 original worked sample questions
│   ├── wonderlic-score-chart.html   # 0–50 score chart, percentiles, job ranges
│   ├── robots.txt                   # Search crawler directives
│   ├── sitemap.xml                  # XML sitemap for all public pages
│   ├── site.webmanifest             # Web app manifest
│   ├── favicon.svg                  # Branded vector favicon
│   ├── apple-touch-icon.png         # 180×180 touch icon
│   ├── og-image.png                 # 1200×630 Open Graph / social preview card
│   ├── app.js                       # Client exam engine, timer, history, support modal
│   ├── data-client.js               # Firestore pack loader + local fallback
│   ├── firebase-config.js           # Public client config
│   ├── sample-bank.js               # Built-in fallback questions
│   ├── styles.css                   # Layout and component styles
│   ├── base.css                     # Base reset and typography rules
│   ├── tokens.css                   # Color, spacing, and type tokens
│   └── bg-art.svg                   # Background vector illustration
├── .gitignore                       # Blocks master DB files, secrets, and local logs
└── README.md
```

## Deployment

Pushes to `main` trigger the `Deploy to GitHub Pages` GitHub Actions workflow, which publishes the static contents of `./public` to GitHub Pages.
