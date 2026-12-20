# Mini RETL

Mini RETL is a **knowledge-based** guide, not a live AI, unless you deliberately enable the optional server-side AI path below. The UI says which one it is.

## Where its knowledge comes from
- **Projects**: read live from the `.project-card` elements in `index.html` (`src/projects.js`). Add a card and Mini RETL, the Technology Map, the palette, the detail dialog and the tag chips all learn about it. Extra per-project facts (features, workflow, limitations) are in `src/project-details.js`.
- **Profile, research, achievements, contact**: `src/mini/facts.js` (`PROFILE`, `RESEARCH`, `ACHIEVEMENTS`, `EMAIL`). Pure data, shared with the optional server function. Copy only facts that are on the site.
- **Counts** (projects, live demos) are computed from the page. Mini RETL never states a repository or star total unless the GitHub sync has actually returned one.
- Anything else gets an honest fallback pointing to email. Nothing is invented.

## Conversation features
Suggested questions (context-aware), typing indicator, a "NEW CHAT" reset, answers with action buttons (including **Open details**, which opens the project dialog), session-persistent history, keyboard support (<kbd>M</kbd> opens, <kbd>Esc</kbd> minimizes and restores focus to the launcher), and a polite live region for screen readers.

## Live demos
Add `data-live="https://…"` to a `.project-card` and Mini RETL, the LIVE badge and the Technology Map pick it up. If a card has no public repo, also add `data-norepo="true"`. Only cards with a demo URL are ever described as live.

## Adding an answer
Add an entry to `INTENTS` in `src/mini/knowledge.js`: `{ id, test: q => score, run: (q, ctx) => reply(...) }`. Highest score (≥ 5) wins.

## Optional Gemini integration (server-side key, already implemented)
`api/mini-retl.js` is a Vercel serverless function.

1. In Vercel, set `GEMINI_API_KEY` (server only) and `GEMINI_MODEL` (a current model id; ids are retired regularly, so check the Gemini docs).
2. Set `VITE_MINI_RETL_ENDPOINT=/api/mini-retl` at build time.
3. Mini RETL then asks the function **only** when the local engine isn't confident, and uses the local answer on any error or timeout.

What the function does: accepts `POST { message, history }`; validates type and size (message ≤ 240 chars, ≤ 6 history turns of ≤ 600 chars); rejects cross-origin browsers; rate-limits per IP (12 requests / 10 min, in-memory, best effort); times out after 8 s; builds its own grounding from `src/mini/facts.js` and `api/_projects.json` (the browser can't supply grounding); instructs the model to answer only from those facts and admit when it doesn't know; never forwards upstream error bodies; keeps the key in a request header only.

`npm test` covers all of this with a mocked upstream. **It has not been run against the live Gemini API.** Check the Gemini data-retention settings for your project before enabling it.
