/* =====================================================================
   Mini RETL · the floating digital companion
   · Chibi RETL: an original 2D SVG character (all-black outfit) that floats,
     blinks, tracks the cursor, talks while replying and changes expression
     (idle · happy · thinking · surprised · wink · sleepy). It glitches in at the
     bottom-right after the welcome scene (see welcome.js).
   · Knowledge-based chat (./knowledge.js), loaded lazily on first use
   · Honest by design: labelled as a scripted guide, never "fully autonomous AI"
   · Gemini-ready: set VITE_MINI_RETL_ENDPOINT to YOUR OWN serverless proxy.
     No API key ever lives in this frontend code (see docs/MINI-RETL.md).
   · Session history in sessionStorage, full keyboard + screen-reader support
   ===================================================================== */
import "./mini-retl.css";
import { sfx } from "../sound.js";
import { chibiSVG, ensureChibiDefs } from "./chibi.js";

const STORE = "retl-mini-chat-v1", SEEN = "retl-mini-seen";
const GREETING = "Hey! I'm Mini RETL, your little guide around this portfolio. Curious about the person behind the code? Ask me anything!";
const GREETING_MORE = [
  "I can walk you through the projects (several have live demos), the published research, the certificates, and the tech behind it all.",
  "Tap a prompt below, or type your own. I only say what's actually on this portfolio, and I'll tell you when I don't know. 😉"
];
const MORE = "More ideas ✦";
const ENDPOINT = import.meta.env?.VITE_MINI_RETL_ENDPOINT || "";       // optional, your own proxy URL
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer:fine)").matches;
const isMobile = () => window.matchMedia("(max-width: 650px)").matches;
const $ = (s, r = document) => r.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------------- */
/* Character                                                        */
/* ---------------------------------------------------------------- */
ensureChibiDefs();
const FACE = chibiSVG("bust"), FACE_HEAD = chibiSVG("head");

/* ---------------------------------------------------------------- */
/* DOM                                                              */
/* ---------------------------------------------------------------- */
const root = document.createElement("div");
root.className = "mr";
root.id = "mini-retl";
root.dataset.sfx = "off";                       // Mini RETL plays its own sounds
root.dataset.mood = "idle";
root.dataset.open = "false";
if (document.body.classList.contains("is-loading")) root.classList.add("is-pending");   // hidden until the intro hands over (glitches in)
root.innerHTML = `  <div class="mr-nudge" id="mr-nudge" hidden>
    <button type="button" class="mr-nudge-go"><span class="mr-nudge-t">Psst… ask me about RETL's projects</span> <span aria-hidden="true">✦</span></button>
    <button type="button" class="mr-nudge-x" aria-label="Dismiss suggestion">✕</button>
  </div>
  <section class="mr-panel" id="mr-panel" role="dialog" aria-label="Chat with Mini RETL" hidden>
    <header class="mr-head">
      <span class="mr-head-av">${FACE_HEAD}</span>
      <div class="mr-head-t"><strong>Mini RETL</strong><span><i class="mr-live" aria-hidden="true"></i>Portfolio guide<em class="mr-sub-x"> · answers from this site</em></span></div>
      <button type="button" class="mr-reset" aria-label="Start a new conversation" title="Start a new conversation"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/></svg><span class="mr-reset-t">NEW CHAT</span></button>
      <button type="button" class="mr-min" aria-label="Minimize chat"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg></button>
    </header>
    <div class="mr-log" id="mr-log" tabindex="0" aria-label="Conversation with Mini RETL"></div>
    <div class="mr-chips" id="mr-chips" role="group" aria-label="Suggested questions"></div>
    <form class="mr-form" id="mr-form" autocomplete="off">
      <label class="mr-sr" for="mr-input">Ask Mini RETL a question</label>
      <input id="mr-input" type="text" maxlength="240" placeholder="Ask about projects, research, tech…" enterkeyhint="send">
      <button type="submit" class="mr-send" aria-label="Send message"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
    </form>
    <p class="mr-foot">Scripted guide, not a live AI. It only knows what's on this portfolio.</p>
    <div class="mr-sr" id="mr-live" role="status" aria-live="polite"></div>
  </section>
  <button type="button" class="mr-launch" id="mr-launch" aria-label="Open chat with Mini RETL" aria-expanded="false" aria-controls="mr-panel">${FACE}<span class="mr-launch-tag" aria-hidden="true">ASK</span></button>`;
document.body.appendChild(root);

const panel = $("#mr-panel", root), launch = $("#mr-launch", root), log = $("#mr-log", root), chipsEl = $("#mr-chips", root);
const form = $("#mr-form", root), input = $("#mr-input", root), sendBtn = $(".mr-send", root), live = $("#mr-live", root);
const nudge = $("#mr-nudge", root);

/* ---------------------------------------------------------------- */
/* Expressions + eye tracking + idle sleep                          */
/* ---------------------------------------------------------------- */
let moodTimer = 0, sleepTimer = 0;
const setMood = (mood, hold = 0) => {
  clearTimeout(moodTimer);
  root.dataset.mood = mood;
  if (hold) moodTimer = setTimeout(() => { root.dataset.mood = "idle"; armSleep(); }, hold);
};
const armSleep = () => {
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => { if (root.dataset.mood === "idle" && !isOpen) root.dataset.mood = "sleepy"; }, 50000);
};
const wake = () => { if (root.dataset.mood === "sleepy") setMood("surprised", 900); armSleep(); };

if (finePointer && !reduceMotion) {
  let raf = 0, px = 0, py = 0;
  window.addEventListener("pointermove", e => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = launch.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      root.style.setProperty("--ex", ((dx / d) * 2.6 * k).toFixed(2));
      root.style.setProperty("--ey", ((dy / d) * 2.2 * k).toFixed(2));
    });
  }, { passive: true });
  window.addEventListener("pointerdown", wake, { passive: true });
}

/* ---------------------------------------------------------------- */
/* State + persistence                                              */
/* ---------------------------------------------------------------- */
let isOpen = false, busy = false, knowledge = null, section = "home";
const ctx = { section: "home", projects: [], lastProject: null, lastTopic: "" };
let history = [], lastChips = null;

try { const saved = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (saved?.history) { history = saved.history.slice(-40); lastChips = saved.chips || null; } } catch { /* ignore */ }
const persist = () => { try { sessionStorage.setItem(STORE, JSON.stringify({ history: history.slice(-40), chips: lastChips })); } catch { /* ignore */ } };

const loadKnowledge = () => knowledge || (knowledge = import("./knowledge.js"));
window.addEventListener("retl:section", e => { section = ctx.section = e.detail; if (isOpen && !history.length) renderChips(); });

/* ---------------------------------------------------------------- */
/* Rendering                                                        */
/* ---------------------------------------------------------------- */
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const toBottom = (smooth = false) => log.scrollTo({ top: log.scrollHeight, behavior: smooth && !reduceMotion ? "smooth" : "auto" });
const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 90;

function renderChips(list, { more = true } = {}) {
  chipsEl.replaceChildren();
  const items = list || lastChips;
  if (!items?.length) return;
  lastChips = items;
  [...items, ...(more ? [MORE] : [])].forEach(t => {
    const b = el("button", t === MORE ? "mr-chip mr-chip-more" : "mr-chip", t); b.type = "button";
    b.addEventListener("click", async () => {
      sfx.play("click");
      if (t === MORE) { const k = await loadKnowledge(); renderChips(k.promptPool(section, 6, history.filter(m => m.r === "u").map(m => m.t)), { more: true }); return; }
      ask(t);
    });
    chipsEl.appendChild(b);
  });
}

function goTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  sfx.play("nav");
  if (isMobile()) close(false);
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function renderActions(actions) {
  if (!actions?.length) return null;
  const wrap = el("div", "mr-actions");
  actions.forEach(a => {
    let node;
    if (a.href) {
      node = el("a", "mr-act", a.label); node.href = a.href;
      if (!a.href.startsWith("mailto:")) { node.target = "_blank"; node.rel = "noreferrer noopener"; }
      node.addEventListener("click", () => sfx.play("card"));
    } else {
      node = el("button", "mr-act", a.label); node.type = "button";
      node.addEventListener("click", () => {
        if (a.go) goTo(a.go);
        else if (a.project) window.dispatchEvent(new CustomEvent("retl:project", { detail: { key: a.project } }));
        else if (a.filter) { goTo("projects"); setTimeout(() => document.querySelector(`.filter[data-filter="${a.filter}"]`)?.click(), 700); }
        else if (a.event) window.dispatchEvent(new CustomEvent("retl:action", { detail: a.event }));
      });
    }
    wrap.appendChild(node);
  });
  return wrap;
}

function messageRow(role, text, { animate = false } = {}) {
  const row = el("div", `mr-msg ${role === "u" ? "is-user" : "is-bot"}${animate ? " is-new" : ""}`);
  if (role === "b") row.appendChild(el("span", "mr-badge", "R."));
  const col = el("div", "mr-col");
  const bubble = el("div", "mr-bubble");
  bubble.textContent = text;
  col.appendChild(bubble); row.appendChild(col);
  log.appendChild(row);
  return { row, col, bubble };
}

function typingRow() {
  const row = el("div", "mr-msg is-bot is-new mr-typing");
  row.appendChild(el("span", "mr-badge", "R."));
  const col = el("div", "mr-col");
  const b = el("div", "mr-bubble"); b.setAttribute("aria-label", "Mini RETL is typing");
  b.innerHTML = "<i></i><i></i><i></i>";
  col.appendChild(b); row.appendChild(col); log.appendChild(row); toBottom(true);
  return row;
}

/** reveal bot text progressively; click the bubble to skip */
function typeInto(bubble, full) {
  return new Promise(resolve => {
    if (reduceMotion) { bubble.textContent = full; resolve(); return; }
    bubble.classList.add("is-typing"); root.classList.add("is-talking");
    const total = Math.min(1100, 260 + full.length * 8), t0 = performance.now();
    let done = false;
    const finish = () => { if (done) return; done = true; bubble.textContent = full; bubble.classList.remove("is-typing"); root.classList.remove("is-talking"); bubble.removeEventListener("click", finish); resolve(); };
    bubble.addEventListener("click", finish);
    const step = now => {
      if (done) return;
      const p = Math.min(1, (now - t0) / total);
      const keepBottom = nearBottom();
      bubble.textContent = full.slice(0, Math.ceil(full.length * p));
      if (keepBottom) toBottom();
      p < 1 ? requestAnimationFrame(step) : finish();
    };
    requestAnimationFrame(step);
  });
}

function restore() {
  log.replaceChildren();
  messageRow("b", GREETING);
  history.forEach(m => {
    const { col } = messageRow(m.r, m.t);
    if (m.a?.length) col.appendChild(renderActions(m.a));
  });
  toBottom();
}

/* ---------------------------------------------------------------- */
/* Answering (local first, optional remote for low-confidence only) */
/* ---------------------------------------------------------------- */
async function answer(text) {
  const k = await loadKnowledge();
  ctx.section = section;
  if (!ctx.projects.length || !ctx.projects[0]?.name) ctx.projects = k.readProjects();
  const local = k.answer(text, ctx);
  if (!ENDPOINT || local.confident) return local;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history: history.slice(-6).map(({ r, t }) => ({ r, t: String(t).slice(0, 600) })) }),   // grounding lives on the server (api/mini-retl.js)
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    if (typeof data.reply === "string" && data.reply.trim()) return { ...local, text: data.reply.trim().slice(0, 1200), confident: true, mood: "happy", remote: true };
  } catch { /* fall through to the honest local answer */ }
  return local;
}

async function ask(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true; sendBtn.disabled = true;
  input.value = "";
  chipsEl.replaceChildren();
  messageRow("u", text, { animate: true });
  history.push({ r: "u", t: text });
  sfx.play("send"); setMood("thinking"); toBottom(true);

  const started = performance.now();
  const typing = typingRow();
  let r;
  try { r = await answer(text); } catch (e) { console.error("[mini-retl]", e); r = { text: "Something glitched on my end. Try again, or email rheillunio2@gmail.com.", mood: "surprised", chips: [] }; }
  const wait = (reduceMotion ? 120 : 420 + Math.min(r.text.length * 5, 600)) - (performance.now() - started);
  if (wait > 0) await sleep(wait);
  typing.remove();

  const { col, bubble } = messageRow("b", "", { animate: true });
  sfx.play("receive"); setMood(r.mood || "happy");
  await typeInto(bubble, r.text);
  const acts = renderActions(r.actions);
  if (acts) { col.appendChild(acts); if (nearBottom()) toBottom(true); }
  live.textContent = r.text.replace(/\n+/g, ". ");
  history.push({ r: "b", t: r.text, a: r.actions?.filter(a => a.href || a.go || a.event || a.project || a.filter) });
  renderChips(r.chips?.length ? r.chips : k0Chips());
  persist();
  if (r.navigate) setTimeout(() => goTo(r.navigate), 450);
  setMood(r.mood || "happy", 2600);
  busy = false; sendBtn.disabled = false;
  if (isOpen && finePointer) input.focus({ preventScroll: true });
}
const k0Chips = () => knowledge ? ["Who is RETL?", "What projects has he built?", "How can I contact him?"] : [];

let greeted = history.length > 0;
async function greetMore(k) {
  busy = true; sendBtn.disabled = true;
  for (const line of GREETING_MORE) {
    setMood("thinking");
    const typing = typingRow();
    await sleep(reduceMotion ? 80 : 650);
    typing.remove();
    const { bubble } = messageRow("b", "", { animate: true });
    sfx.play("receive"); setMood("happy");
    await typeInto(bubble, line);
  }
  setMood("wink", 1800);
  renderChips(k.initialChips(section));
  busy = false; sendBtn.disabled = false;
  toBottom(true);
}

/* ---------------------------------------------------------------- */
/* Open / minimize                                                  */
/* ---------------------------------------------------------------- */
async function open() {
  if (isOpen) return;
  isOpen = true;
  root.dataset.open = "true";
  hideNudge();
  panel.hidden = false;
  requestAnimationFrame(() => panel.classList.add("is-open"));
  launch.setAttribute("aria-expanded", "true");
  launch.setAttribute("aria-label", "Minimize chat with Mini RETL");
  sfx.play("open"); setMood("happy", 1800);
  // focus right away (don't wait for the greeting to finish typing); never on touch screens, where it would pop the keyboard over the chat
  if (finePointer) setTimeout(() => input.focus({ preventScroll: true }), reduceMotion ? 0 : 160);
  if (!log.childElementCount) restore();
  const k = await loadKnowledge();
  if (!history.length && !greeted) { greeted = true; await greetMore(k); }
  else if (!lastChips || !history.length) renderChips(k.initialChips(section));
  else renderChips();
  toBottom();
}

function close(returnFocus = true) {
  if (!isOpen) return;
  isOpen = false;
  root.dataset.open = "false";
  panel.classList.remove("is-open");
  setTimeout(() => { if (!isOpen) panel.hidden = true; }, reduceMotion ? 0 : 280);
  launch.setAttribute("aria-expanded", "false");
  launch.setAttribute("aria-label", "Open chat with Mini RETL");
  sfx.play("close"); setMood("idle"); armSleep();
  if (returnFocus) launch.focus({ preventScroll: true });
}

launch.addEventListener("click", () => (isOpen ? close() : open()));
$(".mr-min", root).addEventListener("click", () => close());
$(".mr-reset", root).addEventListener("click", async () => {
  if (busy) return;
  history = []; lastChips = null; ctx.lastProject = null; ctx.lastTopic = "";
  try { sessionStorage.removeItem(STORE); } catch { /* ignore */ }
  restore();
  live.textContent = "Conversation cleared.";
  const k = await loadKnowledge();
  renderChips(k.initialChips(section));
  input.focus({ preventScroll: true });
});
form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });
root.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen) { e.stopPropagation(); close(); } });
launch.addEventListener("pointerenter", () => { if (!isOpen && root.dataset.mood === "idle") setMood("happy", 1400); }, { passive: true });

/* ---------------------------------------------------------------- */
/* Speech bubble: arrival greeting + scroll-aware peeks             */
/* ---------------------------------------------------------------- */
let nudgeTimer = 0, nudgeAsk = "", awake = false, lastBubble = 0;
function hideNudge() {
  clearTimeout(nudgeTimer);
  nudge.classList.remove("is-in");
  setTimeout(() => { if (!nudge.classList.contains("is-in")) nudge.hidden = true; }, 250);
}
function showNudge(text, { ask: q = "", ms = 7000 } = {}) {
  if (isOpen) return;
  clearTimeout(nudgeTimer);
  $(".mr-nudge-t", root).textContent = text; nudgeAsk = q; lastBubble = Date.now();
  nudge.hidden = false; requestAnimationFrame(() => nudge.classList.add("is-in"));
  sfx.play("bubble"); setMood("happy", 2200);
  nudgeTimer = setTimeout(hideNudge, ms);
}
$(".mr-nudge-go", root).addEventListener("click", () => {
  sfx.play("click"); const q = nudgeAsk; hideNudge();
  open().then(() => { if (q) setTimeout(() => ask(q), 300); });
});
$(".mr-nudge-x", root).addEventListener("click", () => hideNudge());

// he comments on a section the first time you reach it (never while the chat is open, max 5, spaced out)
const PEEKS = {
  about: ["That's the real me 👀 Ask if you're curious.", "Who is RETL?"],
  projects: [() => `${document.querySelectorAll(".project-card").length} projects, ${document.querySelectorAll(".project-card[data-live]").length} live. Try the green LIVE tags!`, "Which projects are live?"],
  stack: ["Pick a tech here and I'll show where it's used.", "What is the Technology Map?"],
  journey: ["TESDA → CS → research. Scroll slowly 😉", "What is the Journey timeline?"],
  achievements: ["Drag a certificate out of the folder 👀", "What are his achievements?"],
  research: ["This one's published. Worth a read!", "What research has he published?"],
  contact: ["Say hi! I can help you figure out what to write.", "How can I collaborate with him?"]
};
const seenPeek = new Set(); let peekCount = 0, peekTimer = 0;
function tryPeek(id) {
  if (!awake || isOpen || section !== id || seenPeek.has(id) || peekCount >= 5) return;
  const wait = 14000 - (Date.now() - lastBubble);
  if (wait > 0) { peekTimer = setTimeout(() => tryPeek(id), wait + 200); return; }   // too soon after the last bubble: try again later if still here
  seenPeek.add(id); peekCount++;
  const [t, q] = PEEKS[id]; showNudge(typeof t === "function" ? t() : t, { ask: q, ms: 6000 });
}
window.addEventListener("retl:section", e => {
  const id = e.detail; clearTimeout(peekTimer);
  if (PEEKS[id] && !seenPeek.has(id)) peekTimer = setTimeout(() => tryPeek(id), 1600);
});

/* ---------------------------------------------------------------- */
/* Glitch-in at the bottom-right (after the welcome scene)          */
/* ---------------------------------------------------------------- */
function burst() {                    // shockwave ring + sparkles around him
  const ring = el("span", "mr-shock"); root.appendChild(ring); setTimeout(() => ring.remove(), 1000);
  for (let i = 0; i < 10; i++) {
    const sp = el("span", "mr-spk"); sp.style.setProperty("--a", `${i * 36 + Math.random() * 20}deg`); sp.style.setProperty("--d", `${46 + Math.random() * 34}px`);
    root.appendChild(sp); setTimeout(() => sp.remove(), 900);
  }
}
function appear({ glitch = true } = {}) {
  if (!root.classList.contains("is-pending")) return;
  root.classList.remove("is-pending");
  const greet = () => { awake = true; showNudge("Hey, it's me again 👋 Ask me anything!", { ask: "Who is RETL?", ms: 8000 }); };
  if (glitch && !reduceMotion) {
    launch.classList.add("is-materializing");
    sfx.play("glitch"); setTimeout(() => { sfx.play("arrive"); burst(); sfx.play("thud"); }, 420);
    setMood("surprised", 900);
    setTimeout(() => { launch.classList.remove("is-materializing"); setMood("happy", 1600); }, 1000);
    setTimeout(greet, 1500);
  } else setTimeout(greet, 800);
}
window.addEventListener("retl:mini-appear", e => appear(e.detail || {}));
(function failsafe() {            // intro skipped / reduced motion / anything unexpected: never leave him hidden
  if (!root.classList.contains("is-pending")) return;
  if (document.body.classList.contains("is-ready")) return setTimeout(() => appear({ glitch: false }), 2500);
  setTimeout(failsafe, 500);
})();

/* ---------------------------------------------------------------- */
/* Public events                                                    */
/* ---------------------------------------------------------------- */
window.addEventListener("retl:action", e => {
  if (e.detail === "mini-open") open();
  if (e.detail === "mini-toggle") (isOpen ? close() : open());
});
window.addEventListener("retl:ask", async e => {
  const text = e.detail?.text;
  if (!text) return;
  await open();
  setTimeout(() => ask(text), 250);
});
// any element with data-ask="…" can open the chat with that question
document.addEventListener("click", e => {
  const t = e.target.closest?.("[data-ask]");
  if (t) { sfx.play("click"); window.dispatchEvent(new CustomEvent("retl:ask", { detail: { text: t.dataset.ask } })); }
});

// warm up the knowledge chunk when the browser is idle, so the first answer is instant
(window.requestIdleCallback || (fn => setTimeout(fn, 2500)))(() => { loadKnowledge(); armSleep(); });

export const miniRetl = { open, close, ask, get isOpen() { return isOpen; } };
