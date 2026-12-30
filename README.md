# Asladdiin92.github.io

Zero-waste, always-online static hub hosted on **GitHub Pages** with **real automated JSON telemetry**, offline PWA support, and dedicated subpages (`/stats/` and `/gypsum/`) — zero bundler, zero `node_modules`.

> **Important (`CNAME` intentionally absent):** Do **not** add a `CNAME` file to this repository. The custom domain `www.asladin.me` is served by **Vercel** (`Asladdiin92/portfolio`). Keeping `CNAME` absent keeps this hub reachable at [`https://asladdiin92.github.io/`](https://asladdiin92.github.io/).

## Pages & Features

| Route | Purpose |
| :--- | :--- |
| `/` | Ultra-fast Link-in-Bio, `www.asladin.me` backup card, Live JSON Pulse strip, `EN | OM` toggle, `?src=` UTM welcome banner, offline SVG QR modal, APK download cards & verified socials |
| `/stats/` | Live Engineering & APK Telemetry dashboard: KPIs, uptime probes, SVG APK download bar chart, byte-weighted language distribution, filterable repo table, 12-week public activity pulse & tabbed JSON API inspector |
| `/gypsum/` | Offline residential gypsum & ceiling estimator (Babile/Oromia): multi-room builder (`1.2m × 0.6m = 0.72 m²` boards), waste slider (`5%–15%`), editable ETB unit prices, SVG cost breakdown chart, `localStorage` jobs, WhatsApp `EN/OM` quote copy, Print/PDF & `.json` backup export/import |
| `404.html` | Smart redirector forwarding `/about`, `/projects`, `/gallery`, `/contact`, `/resume`, `/github`, `/hire` (and nested subpaths) to `https://www.asladin.me<path>` after 2s unless canceled (never hijacks `/stats`, `/gypsum`, or `/data/*`) |

## Automated Real JSON Data (`/data/*.json`)

A zero-dependency Node 20 script ([`.github/scripts/generate-hub-data.mjs`](.github/scripts/generate-hub-data.mjs)) runs every 6 hours via [`.github/workflows/update-hub-data.yml`](.github/workflows/update-hub-data.yml) (`cron: "0 */6 * * *"`, `permissions: contents: write`) and commits **only when meaningful data changes** (ignoring `generatedAt` and `latencyMs`-only diffs).

| Endpoint | Contents |
| :--- | :--- |
| `/data/analytics.json` | Real public repos, stars, forks, followers, byte-weighted language percentages, 12-week public event pulse, and HTTP uptime probes (`asladin.me`, `suuqakoo.asladin.me`, `portfolio-api-zc6g.onrender.com/api/health`) |
| `/data/releases.json` | Real GitHub Release APK download counts, latest asset URL/size, and release history for `Suuqa-Koo` (`portfolio` handled safely when empty/404) |
| `/data/profile.json` | Verified identity, Haramaya University / Babile context, stack highlights, and `EN` / `OM` UI copy dictionary |
| `/data/gypsum-presets.json` | Plasterboard size (`1.2m × 0.6m`), ceiling multipliers, lighting defaults, waste range, and editable local ETB unit price defaults |

## Optional Cookieless Analytics (`links.js`)

Click tracking is **inactive by default** (zero network requests). To activate later, fill in either `analytics.umami` (`websiteId`, `scriptUrl`) or `analytics.goatcounter` (`endpoint`) inside **`links.js`**. Events automatically wire to APK downloads, outbound socials, QR modal, and copy actions.

## Offline PWA Support

`manifest.json` and `sw.js` (`hub-cache-v1`) let `/`, `/stats/`, and `/gypsum/` install as a PWA and stay usable offline:
- `/data/*.json`: **Network-First** with cache fallback.
- Static shell (HTML/CSS/JS/SVG): **Stale-While-Revalidate**.

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`, `http://localhost:8000/stats/`, and `http://localhost:8000/gypsum/`.
