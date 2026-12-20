/* =====================================================================
   RETL · project showcase
   · status badge on every card (only "Live" where a demo URL is supplied)
   · "Details" opens an accessible modal (native <dialog>: focus is trapped,
     Esc closes, focus returns to the button that opened it)
   · everything shown comes from the card in index.html + project-details.js
   ===================================================================== */
import { readProjects } from "./projects.js";
import { DETAILS } from "./project-details.js";

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const DOMAIN_LABEL = { ai: "AI & ML", security: "Cybersecurity", devtools: "Developer Tools", productivity: "Productivity", edu: "Education & Research", ph: "Philippine-focused" };
const STATUS_LABEL = { live: "Live", "in-development": "In development", prototype: "Prototype", archived: "Archived", source: "On GitHub" };
const STATUS_TEXT = {
  live: "A live demo link is provided for this project.",
  "in-development": "Actively being developed.",
  prototype: "A working prototype.",
  archived: "No longer maintained.",
  source: "Source is on GitHub. No live demo is linked from this portfolio."
};

const projects = readProjects();
const byKey = new Map(projects.map(p => [p.key, p]));

const badge = status => {
  const s = status || "source";
  const b = el("span", "pstatus"); b.dataset.status = s;
  b.append(el("i")); b.lastChild.setAttribute("aria-hidden", "true");
  b.append(STATUS_LABEL[s] || STATUS_LABEL.source);
  return b;
};

/* ---------- card additions ---------- */
projects.forEach(p => {
  const body = p.card.querySelector(".project-info")?.firstElementChild;
  if (!body) return;
  const tags = body.querySelector(".project-tags");
  const row = el("div", "project-meta-row"); row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px";
  row.append(badge(p.status));
  p.domains.forEach(d => { const c = el("span", "pstatus", DOMAIN_LABEL[d]); c.style.borderColor = "rgba(168,117,255,.2)"; c.style.color = "#9a8fb0"; row.append(c); });
  (tags || body).after(row);
  const btn = el("button", "project-details-btn", "Details →"); btn.type = "button";
  btn.setAttribute("aria-label", `Open details for ${p.name}`);
  btn.dataset.project = p.key;
  btn.dataset.sfx = "open";
  row.after(btn);
});

/* ---------- dialog ---------- */
let dlg = null, opener = null;
function build() {
  dlg = document.createElement("dialog");
  dlg.className = "pd"; dlg.setAttribute("aria-labelledby", "pd-title");
  dlg.addEventListener("close", () => { document.documentElement.style.overflow = ""; opener?.focus?.({ preventScroll: true }); opener = null; });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });     // backdrop click
  document.body.appendChild(dlg);
}

const section = (title, ...children) => { const s = el("section", "pd__sec"); s.append(el("h3", null, title), ...children); return s; };
const list = items => { const ul = el("ul"); items.forEach(t => ul.append(el("li", null, t))); return ul; };

function fill(p) {
  const d = DETAILS[p.key] || {};
  dlg.replaceChildren();

  const head = el("header", "pd__head");
  const left = el("div");
  left.append(el("span", "pd__kicker", p.featured ? "FEATURED PROJECT" : "PROJECT"));
  const h = el("h2", null, p.name); h.id = "pd-title"; left.append(h);
  const badges = el("div", "pd__badges"); badges.append(badge(p.status));
  p.domains.forEach(x => badges.append(el("span", "pstatus", DOMAIN_LABEL[x])));
  left.append(badges);
  const x = el("button", "pd__x", "✕"); x.type = "button"; x.setAttribute("aria-label", `Close ${p.name} details`);
  x.addEventListener("click", () => dlg.close());
  head.append(left, x);

  const body = el("div", "pd__body");
  const main = el("div"); main.style.display = "grid"; main.style.gap = "20px";
  main.append(section("Overview", el("p", null, p.desc)));
  if (d.problem || d.solution) main.append(section("Problem and solution",
    ...(d.problem ? [el("p", null, `Problem: ${d.problem}`)] : []), ...(d.solution ? [el("p", null, `Solution: ${d.solution}`)] : [])));
  if (d.features?.length) main.append(section("Key features", list(d.features)));
  if (d.flow?.length) {
    const flow = el("div", "pd__flow");
    d.flow.forEach((step, i) => { if (i) flow.append(el("i", null, "→")); flow.append(el("span", null, step)); });
    flow.setAttribute("role", "list"); [...flow.children].forEach(c => c.tagName === "SPAN" ? c.setAttribute("role", "listitem") : c.setAttribute("aria-hidden", "true"));
    main.append(section("Workflow", flow));
  }
  body.append(main);

  const side = el("div"); side.style.cssText = "display:grid;gap:20px;align-content:start";
  const slug = p.card.querySelector(".heart-slot")?.dataset.likeId?.replace("project:", "");
  if (slug) {
    const img = el("img", "pd__tile"); img.src = `/art/tile-${slug}.jpg`; img.width = 600; img.height = 400; img.loading = "lazy"; img.decoding = "async";
    img.alt = `${p.name} project tile artwork`;
    img.addEventListener("error", () => img.remove());
    side.append(img);
    const cap = el("p", "pd__note", "Tile artwork, not a screenshot of the running app. Use the live demo or the repository for the real thing.");
    cap.style.margin = "-12px 0 0"; side.append(cap);
    img.addEventListener("error", () => cap.remove());
  }
  const chips = el("div", "pd__chips");
  [...p.tags, ...(d.stack || [])].forEach(t => chips.append(el("span", null, t)));
  side.append(section("Technical stack", chips));
  const status = [STATUS_TEXT[p.status || "source"]];
  side.append(section("Status", el("p", null, status[0])));
  side.append(section("Known limitations", d.limits?.length ? list(d.limits) : el("p", null, "None documented on this portfolio. The repository README is the best place to check.")));
  if (d.note) side.append(el("p", "pd__note", d.note));
  body.append(side);

  const foot = el("footer", "pd__foot");
  const link = (label, href, ghost) => { const a = el("a", `button ${ghost ? "button-ghost" : "button-primary"}`); a.href = href; a.target = "_blank"; a.rel = "noreferrer noopener"; a.append(label, el("span", null, " ↗")); a.setAttribute("aria-label", `${label} (opens in a new tab)`); return a; };
  if (p.live) foot.append(link("Live demo", p.live));
  if (!p.noRepo && p.href) foot.append(link("Repository", p.href, !!p.live));
  const ask = el("button", "button button-ghost", "Ask Mini RETL ✦"); ask.type = "button";
  ask.addEventListener("click", () => { dlg.close(); window.dispatchEvent(new CustomEvent("retl:ask", { detail: { text: `Tell me about ${p.name}` } })); });
  foot.append(ask);

  dlg.append(head, body, foot);
}

export function openProject(key, from) {
  const p = byKey.get(key);
  if (!p) return false;
  if (!dlg) build();
  fill(p);
  opener = from || document.activeElement;
  document.documentElement.style.overflow = "hidden";
  dlg.showModal();
  dlg.querySelector(".pd__x").focus();
  return true;
}

document.addEventListener("click", e => {
  const b = e.target.closest?.(".project-details-btn");
  if (b) openProject(b.dataset.project, b);
});
window.addEventListener("retl:project", e => { if (e.detail?.key) openProject(e.detail.key); });
