/* =====================================================================
   RETL · keyboard shortcuts
   1–8 jump to a section · M Mini RETL · ? help · Ctrl/⌘ K palette
   (the palette and Konami code live in extras.js)
   Shortcuts never fire while typing, with modifiers held, or over a dialog.
   ===================================================================== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
const SECTIONS = [["home", "Home"], ["about", "About"], ["projects", "Projects"], ["stack", "Toolkit"], ["journey", "Journey"], ["achievements", "Achievements"], ["research", "Research"], ["contact", "Contact"]];
const typing = t => !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
const fire = detail => window.dispatchEvent(new CustomEvent("retl:action", { detail }));

/* ---------- help dialog (built on first use) ---------- */
let help = null, opener = null;
function buildHelp() {
  const root = document.createElement("div");
  root.className = "kb"; root.hidden = true; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "kb-title");
  const mod = isMac ? "⌘" : "Ctrl";
  const rows = [
    [`${mod} K`, "Command palette (or press /)"],
    ["1 – 8", SECTIONS.map(([, n], i) => `${i + 1} ${n}`).join(" · ")],
    ["M", "Open or minimize Mini RETL"],
        ["?", "This list"],
    ["Esc", "Close dialogs, chat or intro"]
  ];
  root.innerHTML = `<div class="kb__panel"><div class="kb__head"><h2 id="kb-title">Keyboard shortcuts</h2><button type="button" class="kb__x" aria-label="Close shortcuts">✕</button></div>
    <dl class="kb__list">${rows.map(([k, d]) => `<div><dt><kbd>${k}</kbd></dt><dd>${d}</dd></div>`).join("")}</dl>
    <p class="kb__foot">Psst: there's a hidden one. It's older than most of us.</p></div>`;
  document.body.appendChild(root);
  root.addEventListener("pointerdown", e => { if (e.target === root) closeHelp(); });
  root.querySelector(".kb__x").addEventListener("click", closeHelp);
  root.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeHelp(); }
    else if (e.key === "Tab") { e.preventDefault(); root.querySelector(".kb__x").focus(); }   // single focusable control
  });
  return root;
}
function openHelp() {
  help ||= buildHelp();
  if (!help.hidden) return;
  opener = document.activeElement; help.hidden = false;
  requestAnimationFrame(() => { help.classList.add("is-open"); help.querySelector(".kb__x").focus(); });
}
function closeHelp() {
  if (!help || help.hidden) return;
  help.classList.remove("is-open");
  setTimeout(() => { help.hidden = true; }, reduceMotion ? 0 : 220);
  opener?.focus?.();
}
const helpOpen = () => !!help && !help.hidden;

/* ---------- key handling ---------- */
window.addEventListener("retl:action", e => { if (e.detail === "shortcuts") openHelp(); });
window.addEventListener("keydown", e => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
  if (!document.body.classList.contains("is-ready")) return;                 // not during the intro
  if (document.querySelector(".cmdk:not([hidden])") || helpOpen()) return;
  const lb = document.getElementById("lightbox"); if (lb && !lb.hidden) return;

  if (e.key === "?") { e.preventDefault(); openHelp(); return; }
  const k = e.key.toLowerCase();
  if (k === "m") { e.preventDefault(); fire("mini-toggle"); return; }
  if (/^[1-8]$/.test(e.key)) {
    e.preventDefault();
    document.getElementById(SECTIONS[+e.key - 1][0])?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
});
