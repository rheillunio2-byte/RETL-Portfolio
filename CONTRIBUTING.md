<div align="center">

<img src="docs/assets/retl-contributing-header.gif" alt="CONTRIBUTING TO RETL-PORTFOLIO. Improve the experience. Build together." width="100%">

</div>

Thanks for taking the time to look at this project! 💜
This is a **personal portfolio**, so contributions work a little differently from a typical open-source library. This guide explains what's welcome, what isn't, and how to get a change merged smoothly.

## Contents

[What's welcome](#whats-welcome) · [What's not accepted](#whats-not-accepted) · [Ground rules](#ground-rules) · [Prerequisites and setup](#development-prerequisites-and-setup) · [Architecture](#project-architecture) · [Coding conventions](#coding-conventions) · [Branches and commits](#branch-naming-and-commit-conventions) · [Testing](#testing-requirements) · [Pull requests](#pull-request-workflow) · [Accessibility](#accessibility-expectations) · [Security](#security-reporting)

## What's welcome

- 🐛 **Bug fixes**: layout glitches, broken interactions, console errors
- ♿ **Accessibility improvements**: focus handling, contrast, screen-reader labels, keyboard support
- 📱 **Responsive fixes** for a specific phone, tablet or browser
- ⚡ **Performance improvements**: smaller bundles, smoother animations, lazy loading, listener/animation cleanup
- 🧪 **Tests and tooling** that fit the existing lightweight setup
- 📝 **Docs**: typos, clearer sections, better setup instructions
- 💡 **Ideas** that fit the visual style (open an issue first)

## What's not accepted

The portfolio's *content and identity* are personal. **Do not open PRs that change, add or replace:**

- Bio text, project descriptions, timeline entries, certificates, awards or research details
- Photos, logos, brand art or any identity-related asset (`public/art`, `public/certs`, `public/brand`, `logo.svg`)
- Social links or contact details, including the contact form's destination
- Project status, live-demo URLs or "facts" about RETL's work, unless the owner has asked for it. Statuses are deliberately conservative and must never be invented.

Also not accepted: tracking, analytics, ads, third-party scripts, autoplaying audio, or anything that puts a secret in frontend code.

If you're building **your own** portfolio from this, fork it and make it yours. The README's project-showcase section explains the `data-*` attributes to edit. The reusable code is MIT; the personal content is not licensed for reuse (see [README](README.md#contributing-and-license)).

## Ground rules

- Be kind and constructive. Harassment, hate speech and personal attacks aren't tolerated and will get you blocked.
- **Sound is optional.** It is off by default, remembered per visitor, and controllable from the top bar. Never make it autoplay or loud by default, and never remove the toggle.
- Don't fabricate. Facts in the UI, in Mini RETL and in the docs must be traceable to the portfolio's own content.

## Development prerequisites and setup

Requires **Node.js 18+** and Git. (Python 3 with Pillow is only needed to regenerate the README/CONTRIBUTING header GIFs.)

```bash
git clone https://github.com/<your-username>/RETL-Portfolio.git   # your fork
cd RETL-Portfolio
npm ci
npm run dev        # http://localhost:5173
```

Before opening a PR:

```bash
npm run check      # asset references, header GIFs, grounding file in sync, secret scan
npm test           # offline tests for api/mini-retl.js
npm run build      # must pass; also regenerates api/_projects.json
```

## Project architecture

- The page is **plain HTML + vanilla ES modules**. Content is in `index.html`, global styling in `src/style.css`, behaviour in `src/main.js` and feature modules beside it.
- **React is used only for "islands"** in `src/components/`, mounted from `src/islands.jsx`. Don't turn the page into a React app.
- **The cards in `index.html` are the source of truth for projects.** `src/projects.js` reads them; the palette, Technology Map, Mini RETL, showcase dialog and `api/_projects.json` all derive from them. Don't add a second copy of project data. Extra verified facts go in `src/project-details.js`.
- Facts about RETL that Mini RETL and the optional AI function share live in `src/mini/facts.js`.
- `api/mini-retl.js` is an optional Vercel function. Secrets only ever come from `process.env` there.
- Each feature keeps its **own CSS file** and **namespaced class names** (`.boot-*`, `.cmdk-*`, `.frame*`, `.star-*`, `.pd*` for the project dialog, `.mr-*` for Mini RETL).
- A repo map is in the README's [Technical architecture](README.md#technical-architecture).

## Coding conventions

- Match surrounding code: 2-space indentation, double quotes, `const`/`let`, small focused functions.
- **No new dependencies** without a strong reason in the PR (bundle size matters).
- Build DOM with `textContent`/`createElement` (or escape) for any data that didn't come from your own source. No `innerHTML` with unescaped external text.
- Every listener, observer and animation frame you add needs cleanup or a clear lifetime; pause loops while `document.hidden`.
- Comments explain *why*, not *what*. No stray `console.log`.
- Images: resize and compress before committing; big originals don't belong in `public/`.

## Branch naming and commit conventions

Branch from `main`: `fix/dock-focus-ring`, `a11y/palette-aria`, `perf/lazy-wall`, `feat/showcase-sort`, `docs/readme-deploy`.

Use [Conventional Commits](https://www.conventionalcommits.org): `fix: keep the photo deck from throwing while busy`, `feat: …`, `docs: …`, `perf: …`, `a11y: …`, `chore: …`. Keep PRs focused: one fix or feature each.

## Testing requirements

- `npm run check`, `npm test` and `npm run build` must pass (CI runs all three).
- For UI changes, test by hand in a real browser: desktop and a ~375px viewport, keyboard only, and with `prefers-reduced-motion` on. Say which browsers you actually used; don't tick a box you didn't test.
- If you change the API function, add or update a case in `scripts/test-api.mjs`.
- If you change a project card, run `npm run build` and commit the regenerated `api/_projects.json`.

## Pull request workflow

1. Open an issue first for anything non-trivial.
2. Fork, branch, commit, push.
3. Open a PR against `main` using the template: *what* and *why*, linked issue (`Closes #12`), before/after screenshots for visual changes.
4. CI must be green. Address review comments with follow-up commits.

## Accessibility expectations

- Everything operable by keyboard with a **visible focus indicator**; dialogs trap and restore focus and close on <kbd>Esc</kbd> (prefer native `<dialog>`).
- Buttons and links have meaningful accessible names; images have appropriate `alt` text (empty for decorative).
- Respect **`prefers-reduced-motion`**: motion must degrade, not just slow down.
- Don't rely on colour alone; keep text contrast sufficient on the dark background.
- Announce dynamic results (e.g. filters) through a polite live region.
- Touch targets ≥ 32px on mobile; no horizontal scrolling at 375px.

## Security reporting

If you find a security issue (for example, something that could expose visitor data, leak a credential, or abuse the contact form or `/api/mini-retl`), please **don't** open a public issue. Email **rheillunio2@gmail.com** with the details and allow a reasonable time to fix it first. Never commit real keys; use `.env.example` as the template.

## Questions?

Open an [issue](https://github.com/rheillunio2-byte/RETL-Portfolio/issues) or use the links in the README. And if you just enjoyed the project, a ⭐ on the repo is the nicest contribution of all.

Thank you for helping make this better! 💜
