<div align="center">

<img src="docs/assets/retl-readme-header.gif" alt="RETL | DEVELOPER PORTFOLIO. Building ideas into real things." width="100%">

[![Stars](https://img.shields.io/github/stars/rheillunio2-byte/RETL-Portfolio?style=for-the-badge&logo=github&color=a875ff&labelColor=100d17)](https://github.com/rheillunio2-byte/RETL-Portfolio/stargazers)
[![Forks](https://img.shields.io/github/forks/rheillunio2-byte/RETL-Portfolio?style=for-the-badge&logo=github&color=7541c7&labelColor=100d17)](https://github.com/rheillunio2-byte/RETL-Portfolio/network/members)
[![Issues](https://img.shields.io/github/issues/rheillunio2-byte/RETL-Portfolio?style=for-the-badge&color=a875ff&labelColor=100d17)](https://github.com/rheillunio2-byte/RETL-Portfolio/issues)
![Vite](https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white&labelColor=100d17)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white&labelColor=100d17)

</div>

## Introduction

This is the source of **RETL's developer portfolio**: a cinematic, dark-and-purple site that introduces Rheil Evans Lunio (RETL), a Computer Science student and developer in Cagayan de Oro, Philippines, and shows the work behind 12 projects, a published research paper and the technologies used.

It is a Vite site written in plain HTML, CSS and vanilla JavaScript, with a few React 19 "islands" and one WebGL effect. The goal is a site people remember **and** one that gives recruiters and collaborators real evidence: project categories, status, stack, features, honest limitations, and links to the source.

> **Like it? [Star the repo](https://github.com/rheillunio2-byte/RETL-Portfolio).** Ideas and fixes are welcome too; see [CONTRIBUTING.md](CONTRIBUTING.md).

## Preview

<p align="center"><img src="docs/assets/preview-hero.jpg" alt="Hero section of the RETL portfolio" width="860"></p>

| Project wall and filters | Project detail dialog |
|---|---|
| <img src="docs/assets/preview-projects.jpg" alt="Project cards with category filters and status badges"> | <img src="docs/assets/preview-project-details.jpg" alt="Detail dialog for the PhishLens project"> |

| Mini RETL | Mobile |
|---|---|
| <img src="docs/assets/preview-mini-retl.jpg" alt="Mini RETL answering a question"> | <img src="docs/assets/preview-mobile.jpg" alt="Mobile layout" width="260"> |

*Screenshots were captured from the production build in headless Chromium. Because that environment has no internet access, the GitHub sync shows its fallback state and web fonts fall back to system fonts; the real site loads Manrope and DM Mono.*

## Contents

[Key features](#key-features) · [Architecture](#technical-architecture) · [Tech stack](#technology-stack) · [Setup](#installation-and-setup) · [Environment variables](#environment-variables) · [Scripts](#available-scripts) · [Project showcase](#project-showcase) · [Mini RETL](#mini-retl-architecture) · [API integrations](#api-integrations) · [Deploy](#deployment) · [Performance and accessibility](#performance-and-accessibility) · [Known limitations](#known-limitations) · [Roadmap](#roadmap) · [Contributing and license](#contributing-and-license)

## Key features

| | |
|---|---|
| 🎬 **Cinematic intro** | Cold-boot terminal, a robot eye that tracks the cursor, then a dive into the pupil while particles form the emblem. Skippable (button or <kbd>Esc</kbd>). Skipped automatically for visitors who prefer reduced motion. |
| 🗂️ **Project showcase** | Twelve curated projects with category filters, a status badge and a detail dialog (overview, features, stack, workflow where known, limitations, links). See [Project showcase](#project-showcase). |
| 🤖 **Mini RETL** | A floating guide that answers from the portfolio's own content. Scripted, not a live AI, with an optional server-side Gemini path. |
| ⌨️ **Command palette** | <kbd>Ctrl/⌘</kbd>+<kbd>K</kbd> or <kbd>/</kbd>: search sections, projects, socials. Built from the page, so new projects appear automatically. |
| 🧭 **Floating dock** | Section navigation with active-section tracking and number-key shortcuts (<kbd>1</kbd>–<kbd>8</kbd>). |
| 🃏 **Holographic card, drift wall, photo deck, certificates folder** | Interactive showpieces, all operable by keyboard where they take input. |
| 🗺️ **Technology Map** | Technologies grouped by role (languages, frameworks and build, workflow) and areas of interest drawn from the project categories. Select one to see the projects that use it, their status, and which other technologies are tagged together with it. All counts are computed from the project cards. |
| 🔊 **Optional sound** | Synthesized UI sounds (no audio files). **Off until you choose it**, remembered, and controllable from the top bar. |
| 📬 **Contact form** | Validation, honeypot, cooldown, and a `mailto:` fallback. Success is shown only when delivery is confirmed. |
| 🔄 **GitHub sync** | Curated projects stay separate from auto-synced public repositories, which are cached, de-duplicated and rate-limit aware. |

## Technical architecture

```text
index.html  ──  all content (sections, project cards with data-* metadata)
   │
   ├─ src/main.js          reveals, filters, particles, GitHub sync, contact form, lightbox
   ├─ src/showcase.js      status badges + project detail dialog  ◄── src/project-details.js (verified facts)
   ├─ src/github.js        cached, rate-limit-aware GitHub fetch shared by sync and star counter
   ├─ src/sound.js         opt-in synthesized audio + toggle
   ├─ src/mini/            Mini RETL: UI, intent engine (knowledge.js), shared facts (facts.js)
   ├─ src/islands.jsx      mounts React 19 components (Dock, HoloCard, DriftWall, …) into placeholders
   └─ api/mini-retl.js     OPTIONAL Vercel function → Gemini (server-side key, grounded, rate-limited)
```

Design rules: the page is the source of truth. Features read project data from the cards in `index.html` instead of keeping a second copy, and `scripts/extract-projects.mjs` derives the server-side grounding from the same cards. React is used only for self-contained islands; heavy ones are code-split.

## Technology stack

| Layer | Tools |
|---|---|
| Build | [Vite 6](https://vitejs.dev), automatic JSX runtime (no framework plugin) |
| UI islands | [React 19](https://react.dev), React Bits-style components in `src/components/` |
| WebGL | [`ogl`](https://github.com/oframe/ogl) (ElectricLogo) |
| Icons | `react-icons`, `@hugeicons/core-free-icons` |
| Page and logic | Hand-written HTML, CSS and ES modules |
| Services | GitHub REST API (public), FormSubmit (contact), optional Gemini via your own Vercel function |

## Installation and setup

Requires **Node.js 18+**.

```bash
git clone https://github.com/rheillunio2-byte/RETL-Portfolio.git
cd RETL-Portfolio
npm ci          # or: npm install
npm run dev     # http://localhost:5173
```

## Environment variables

All optional. The site works with none of them.

| Variable | Where | Purpose |
|---|---|---|
| `VITE_MINI_RETL_ENDPOINT` | build time, **public** | URL of the Mini RETL AI endpoint, e.g. `/api/mini-retl`. Leave empty to keep Mini RETL fully local. |
| `GEMINI_API_KEY` | server only (Vercel project settings) | Key for `api/mini-retl.js`. Never prefix with `VITE_`; it must not reach the browser. |
| `GEMINI_MODEL` | server only | Gemini model id. Model ids are retired regularly, so check the [Gemini API docs](https://ai.google.dev/gemini-api/docs/models) and set a current one. The default in code may be outdated. |
| `ALLOWED_ORIGINS` | server only | Extra comma-separated origins allowed to call the endpoint (same-origin is always allowed). |
| `VITE_LIKES_ENDPOINT` | build time, public | Optional global heart counts (see `src/likes.js`). |

See `.env.example`.

## Available scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Regenerates `api/_projects.json`, then builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm run check` | Repo sanity checks: referenced assets exist, GIF headers are valid, grounding file is in sync, no secrets in source |
| `npm test` | Offline tests for the Mini RETL API function (validation, rate limit, timeouts, key handling) |

## Project showcase

Projects live as `<article class="project-card">` blocks in `index.html`. Useful attributes:

| Attribute | Meaning |
|---|---|
| `data-domains="ai security …"` | Categories for the filters: `ai`, `security`, `devtools`, `productivity`, `edu`, `ph` (a project can have several) |
| `data-live="https://…"` | A live demo URL. **Only cards with this attribute show a "Live" badge.** |
| `data-status="in-development"` | Optional override: `live`, `in-development`, `prototype`, `archived`. Cards with none of these show a neutral "On GitHub" badge instead of guessing. |
| `data-norepo="true"` | No public repository to link |

The detail dialog combines the card with `src/project-details.js` (features, workflow, limitations). That file contains **only facts already published on the portfolio or the project's own page**; if a fact isn't known the block is omitted or marked "not documented". Tile images in the dialog are labelled as artwork, not screenshots.

## Mini RETL architecture

1. **Local engine (default).** `src/mini/knowledge.js` scores the visitor's question against intents (about, skills, projects, research, achievements, contact, sound, stats, …), reading project data **live from the page** so it can't drift from the cards. It never calls a network.
2. **Honest fallback.** Low-confidence questions get a clear "I don't know" with the contact email, not a guess.
3. **Optional AI path.** Only if `VITE_MINI_RETL_ENDPOINT` is set *and* the local engine isn't confident, the browser POSTs `{ message, history }` to `api/mini-retl.js`. That function holds the key, builds its own grounding from `src/mini/facts.js` and `api/_projects.json`, validates input, enforces a per-IP rate limit and an 8 s timeout, and returns a short reply. **Any failure silently falls back to the local answer.**
4. Facts shared by both paths live in `src/mini/facts.js`.

Mini RETL does not pretend to be a live AI unless that endpoint is configured. Details: [docs/MINI-RETL.md](docs/MINI-RETL.md).

## API integrations

- **GitHub REST API** (no token): public repositories and star count, through `src/github.js`: 10-minute session cache, stale-cache fallback, explicit rate-limit message, only this account's non-fork public repos are shown, duplicates of curated cards are removed, and no number is displayed unless GitHub returned it.
- **FormSubmit** (contact): the first submission triggers an activation email that must be confirmed once. The form reports success **only** when the response says `success: "true"`; anything else shows "NOT sent" with a prefilled `mailto:` link. *Delivery to the real inbox has not been verified from this repository's test environment.*
- **Gemini** (optional, server-side): see above. *Not exercised against the live API during development; the function is covered by offline tests with a mocked upstream.*

## Deployment

Static Vite site, plus an optional serverless function.

- **Vercel (recommended):** import the repo, build command `npm run build`, output `dist`. `api/mini-retl.js` is deployed automatically as a function. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in the project's environment settings and set `VITE_MINI_RETL_ENDPOINT=/api/mini-retl` to enable AI answers.
- **Netlify / Cloudflare Pages / GitHub Pages:** the static site works; the function in `api/` is Vercel-specific. GitHub project pages need root-absolute asset paths (`/art/…`) made base-aware first.
- Canonical URL, Open Graph and sitemap currently point to `https://retl-portfolio.vercel.app`. Change them in `index.html` and `public/sitemap.xml` if you deploy elsewhere.
- CI (`.github/workflows/ci.yml`) runs install, `check`, `test` and `build` on every push and PR.

## Performance and accessibility

- Heavy React/WebGL islands are code-split and mounted near the viewport; images are lazy-loaded; the background canvas and cursor loops pause while the tab is hidden.
- `prefers-reduced-motion` is honoured: intro bypassed, ambient canvas hidden, animations and transitions collapsed, sound starts off.
- Keyboard: skip link, visible focus rings, palette, dock, filters (with `aria-pressed` and a live result count), photo deck, lightbox and the project dialog (native `<dialog>`, focus trapped, <kbd>Esc</kbd> closes and restores focus).
- Sound is never autoplayed; choice is explicit and remembered.
- Photos in `public/art` and `public/certs` are RETL's personal content and were intentionally **not** recompressed.

## Known limitations

- **Live status is owner-declared.** "Live" means a demo URL is provided on the card; deployments were not independently verified from the build environment.
- The Technology Map's relationships come from the tags on the cards, so they are only as detailed as those tags (for example Python and Git have few or no co-tags). The About section presents skills through projects; there are no skill percentages.
- Only PhishLens has a documented problem/solution; other projects show overview, features and stack. Memora, Barangay-Flow, SakaySense and OPTIVEX are **not** on the site, so there are no case studies for them.
- No Lighthouse, screen-reader or Safari/Firefox testing has been done; automated browser checks ran in headless Chromium only.
- The Mini RETL rate limiter is in-memory per function instance (best effort).
- React is part of the main bundle because the dock mounts immediately; the build prints a harmless dynamic-import notice for it.
- Visitor hearts are per-browser unless `VITE_LIKES_ENDPOINT` is set.

## Roadmap

- Verify live demos and fill `data-status` for each project.
- Real screenshots of each project's running app for its detail dialog.
- Shared-store rate limiting for the Mini RETL function.
- Long-form case studies for flagship projects once their details are written up.
- Lighthouse and assistive-technology audit.

## Contributing and license

Read **[CONTRIBUTING.md](CONTRIBUTING.md)** first; it explains what not to send (personal content belongs to RETL). Changes are tracked in [CHANGELOG.md](CHANGELOG.md).

- **Code:** MIT, see [LICENSE](LICENSE). If you build on it, please credit the project.
- **Personal content** (photos, certificates, logo and brand art, bio and copy) belongs to RETL and is not licensed for reuse.
- Component patterns inspired by [React Bits](https://reactbits.dev). Fonts: Manrope and DM Mono (SIL OFL). The header GIFs are generated by `docs/assets/src/make_headers.py`.

## Connect

**Rheil Evans Lunio (RETL)**: [GitHub](https://github.com/rheillunio2-byte) · [LinkedIn](https://www.linkedin.com/in/rheil-evans-lunio-039560423/) · [Instagram](https://www.instagram.com/i_onre/) · [TikTok](https://www.tiktok.com/@i_onremf) · [Facebook](https://www.facebook.com/rheil.evans) · [rheillunio2@gmail.com](mailto:rheillunio2@gmail.com)
