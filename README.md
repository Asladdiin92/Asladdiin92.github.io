# Asladdiin92.github.io

Zero-waste, always-online static hub hosted on **GitHub Pages** for two jobs:

1. **Ultra-Fast Link-in-Bio & Android APK Hub** — Built for TikTok, YouTube, Facebook, and GitHub bios with no framework, bundler, or blocking web fonts so it loads fast on slow mobile data.
2. **Backup Hub & Smart Redirect for [`www.asladin.me`](https://www.asladin.me/)** — Stays online 24/7 as a fallback card and forwards known portfolio routes (`/about`, `/projects`, `/gallery`, `/contact`, `/resume`, `/github`, `/hire`, and subpaths) safely to `www.asladin.me`.

> **Important (`CNAME` intentionally absent):** Do **not** add a `CNAME` file to this repository. The custom domain `www.asladin.me` is served by **Vercel** (`Asladdiin92/portfolio`). Keeping `CNAME` deleted avoids DNS/Pages conflicts and keeps this hub reachable at [`https://asladdiin92.github.io/`](https://asladdiin92.github.io/).

## Files

| File | Purpose |
| :--- | :--- |
| `index.html` | Link-in-bio hub, `www.asladin.me` backup card, live APK download section, projects & verified socials |
| `404.html` | Smart redirect handler (2s countdown + Cancel button for known portfolio routes, clean 404 card otherwise) |
| `links.js` | **Single place to edit** social links, featured projects, and APK release endpoints |
| `app.js` | Zero-dependency vanilla JS (avatar fallback, `?go=portfolio` redirect, cached GitHub Releases fetch, copy link) |
| `styles.css` | Pure CSS matching `asladin.me` palette (deep obsidian, indigo/violet accent, emerald APK accent, reduced motion) |
| `favicon.svg` | Minimal SVG monogram favicon |

## Routes & Triggers

- `/` — Loads the Link-in-Bio & APK hub immediately (no blind redirect).
- `/?go=portfolio` — Smooth 1.5s smart redirect to `https://www.asladin.me/` with a **Cancel / Stay on Hub** button.
- `/about`, `/projects`, `/gallery`, `/contact`, `/resume`, `/github`, `/hire` (and nested subpaths) — Handled by `404.html`, redirecting to `https://www.asladin.me<path>` after 2 seconds unless canceled.

## Editing Social Links & Projects

Edit **`links.js`** only — no build step required:

- Add/update verified URLs in `window.HUB_CONFIG.socials` (commented slots are included for **YouTube**, **Telegram**, and **Phone**).
- Update featured repos in `window.HUB_CONFIG.projects`.
- APK release checks (`Suuqa-Koo` and `Asladdiin Portfolio`) live in `window.HUB_CONFIG.apks` and cache responses in `sessionStorage` for 15 minutes to avoid GitHub API rate limits.

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.
