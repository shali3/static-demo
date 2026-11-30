# static-demo

A clean, zero-dependency static HTML, CSS, and JavaScript demo page hosted on GitHub Pages.

## Live Demo

- **GitHub Pages:** https://shali3.github.io/static-demo/

## Features

- **Live JSON Feed (`data.json`)** — Automatically polls `data.json` every 3 seconds using cache-busted `fetch()`, highlights changes when data updates, and supports pause/resume, manual refresh, and a Formatted / Raw JSON toggle.
- **Semantic HTML5 (`index.html`)** — Accessible landmarks, keyboard navigation, and SEO metadata.
- **Design Token CSS (`styles.css`)** — Custom properties, fluid responsive layout, and automatic/manual light & dark theming.
- **Vanilla JavaScript (`app.js`)** — Live CSS token workbench with clipboard export, keyboard theme shortcut (`T`), and a `localStorage`-persisted scratchpad.

## Local Preview

Because browsers restrict `fetch()` on `file://` URLs, serve the folder with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
