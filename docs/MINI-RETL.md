# Mini RETL

Mini RETL is a **knowledge-based** guide, not a live AI. It answers from the portfolio's own content and says so in the UI.

## Where its knowledge comes from
- **Projects**: read live from the `.project-card` elements in `index.html` (`src/projects.js`). Add a card and Mini RETL, the Technology Map and the tag chips all learn about it.
- **Profile, research, achievements, contact**: `src/mini/knowledge.js` (`PROFILE`, `RESEARCH`, `ACHIEVEMENTS`). Copy only facts that are on the site.
- Anything else gets an honest fallback pointing to email. Nothing is invented.

## Live demos
Add `data-live="https://…"` to a `.project-card` and Mini RETL, the green LIVE chip and the Technology Map pick it up. If a card has no public repo, also add `data-norepo="true"` and point its ↗ link at the live site. Extra per-project facts live in the `EXTRA` map in `knowledge.js`.

## Adding an answer
Add an entry to `INTENTS` in `knowledge.js`: `{ id, test: q => score, run: (q, ctx) => reply(...) }`. Highest score (≥ 5) wins.

## Future Gemini integration (no key in the frontend)
1. Create your own serverless function (e.g. `api/mini-retl.js` on Vercel) that holds `GEMINI_API_KEY` as a **server-side** environment variable.
2. It receives `{ message, history, grounding }` (grounding comes from `buildGrounding()` and contains only portfolio facts), calls Gemini with a system prompt such as *"Answer only from the grounding text; if it isn't there, say you don't know"*, and returns `{ "reply": "..." }`.
3. Set `VITE_MINI_RETL_ENDPOINT=/api/mini-retl` in Vercel. Mini RETL then asks the proxy **only** when the local knowledge base has no confident answer, and falls back to the local reply on any error or timeout.

Rate-limit the function and never return the key. Without the variable set, the site makes no network call for chat.
