/* =====================================================================
   RETL · Technology Map
   Click a language, tool or interest and see which projects use it.
   Data comes from the project cards in index.html (never duplicated here),
   so the map stays correct when projects are added or edited.
   Also owns the project-grid highlight ("Show in project grid").
   ===================================================================== */
import { readProjects } from "./projects.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const scrollTo = node => node?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

/* grouped by what each technology is (languages / frameworks and build tools / workflow tools) */
const TECH_GROUPS = [
  ["LANGUAGES", ["Python", "JavaScript", "TypeScript", "HTML", "CSS"]],
  ["FRAMEWORKS & BUILD", ["React", "Vite"]],
  ["WORKFLOW & TOOLS", ["Git", "GitHub", "VS Code"]]
];
const TECH = TECH_GROUPS.flatMap(([, names]) => names);
const STATUS_LABEL = { live: "LIVE", "in-development": "IN DEVELOPMENT", prototype: "PROTOTYPE", archived: "ARCHIVED" };
/** things the portfolio itself says about a technology (see README / site copy) */
const NOTES = {
  React: "Also powers the interactive islands on this very portfolio (React 19).",
  Vite: "This portfolio is built and bundled with Vite 6.",
  JavaScript: "This portfolio's logic is hand-written vanilla JavaScript (ES modules).",
  HTML: "This portfolio's pages are hand-written HTML.",
  CSS: "This portfolio's styling is hand-written CSS.",
  GitHub: "The portfolio's source lives on GitHub, and the Projects section syncs live with public repositories."
};
/* areas of interest come from the categories on the cards (data-domains), so they can't drift from the project wall */
const TOPICS = [
  { name: "AI-assisted development", test: p => p.domains.includes("ai"), note: "Workflows and utilities that pair Python with AI models to make everyday work faster." },
  { name: "Web applications", test: p => p.category === "web", note: "Responsive, thoughtfully designed interfaces built with React, Vite, and modern JavaScript." },
  { name: "Cybersecurity", test: p => p.domains.includes("security"), note: "" },
  { name: "Developer tools", test: p => p.domains.includes("devtools"), note: "" },
  { name: "Productivity", test: p => p.domains.includes("productivity"), note: "" },
  { name: "Education & learning", test: p => p.domains.includes("edu"), note: "" },
  { name: "Philippine-focused solutions", test: p => p.domains.includes("ph"), note: "" },
  { name: "Data analysis", test: () => false, research: true, note: "Statistical modeling and analysis, turned into something people can actually explore." },
  { name: "Research", test: () => false, research: true, note: "Published research combining multistate Markov chain and logistic modeling, shipped with its own web application." }
];

const groupsEl = $("#tm-groups"), panel = $("#tm-panel");
if (groupsEl && panel) init();

function init() {
  const projects = readProjects();
  const researchLink = $(".research-card a.button")?.href;
  const entries = [
    ...TECH.map(name => ({ kind: "tech", name, test: p => p.tags.some(t => t.toUpperCase() === name.toUpperCase()), note: NOTES[name] || "" })),
    ...TOPICS.map(t => ({ kind: "topic", ...t }))
  ];
  entries.forEach(e => { e.matches = projects.filter(e.test); });

  const buttons = new Map();
  const GROUPS = [...TECH_GROUPS.map(([label, names]) => [label, e => e.kind === "tech" && names.includes(e.name)]), ["AREAS OF INTEREST", e => e.kind === "topic"]];
  GROUPS.forEach(([label, pick]) => {
    const g = el("div", "tm-group"); g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
    g.appendChild(el("span", "tm-label", label));
    const row = el("div", "tm-chips");
    entries.filter(pick).forEach(e => {
      const b = el("button", "tm-chip"); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.append(el("span", null, e.name));
      if (e.matches.length) b.append(el("sup", null, String(e.matches.length)));
      b.addEventListener("click", () => select(e));
      buttons.set(e.name, b); row.appendChild(b);
    });
    g.appendChild(row); groupsEl.appendChild(g);
  });

  let current = null;
  function select(e) {
    current = e;
    buttons.forEach((b, name) => b.setAttribute("aria-pressed", String(name === e.name)));
    panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap");
    panel.replaceChildren();

    const n = e.matches.length;
    const head = el("div", "tm-ph");
    head.append(el("h3", null, e.name), el("span", null, n ? `${n} project${n > 1 ? "s" : ""}` : e.research ? "RESEARCH" : "TOOLKIT"));
    panel.appendChild(head);

    if (n) {
      const ul = el("ul", "tm-list");
      e.matches.forEach(p => {
        const li = el("li"), a = el("a", "tm-row"); a.href = p.href; a.target = "_blank"; a.rel = "noreferrer noopener";
        a.setAttribute("aria-label", `${p.name} repository (opens in a new tab)`);
        const txt = el("span", "tm-row-t"); txt.append(el("strong", null, p.name), el("small", null, [p.tags.join(" · "), STATUS_LABEL[p.status]].filter(Boolean).join("  ·  ")));
        a.append(txt, el("b", null, "↗")); li.appendChild(a); ul.appendChild(li);
      });
      panel.appendChild(ul);
    } else if (!e.research) {
      panel.appendChild(el("p", "tm-note", `${e.name} is on my toolkit list, but none of the project cards are tagged with it. The full repository list on GitHub shows more.`));
    }
    if (e.note) panel.appendChild(el("p", "tm-note", e.note));

    // relationships: other technologies that appear on the same project cards (counted from the cards)
    if (n && e.kind === "tech") {
      const ids = new Set(e.matches.map(p => p.key));
      const related = entries.filter(o => o.kind === "tech" && o !== e)
        .map(o => ({ o, shared: o.matches.filter(p => ids.has(p.key)).length })).filter(r => r.shared).sort((a, b) => b.shared - a.shared).slice(0, 5);
      if (related.length) {
        const rel = el("div", "tm-related"); rel.append(el("span", "tm-label", "TAGGED TOGETHER WITH"));
        const chips = el("div", "tm-chips");
        related.forEach(({ o, shared }) => {
          const c = el("button", "tm-chip"); c.type = "button";
          c.setAttribute("aria-label", `${o.name}, shares ${shared} project${shared > 1 ? "s" : ""} with ${e.name}. Show ${o.name}`);
          c.append(el("span", null, o.name), el("sup", null, String(shared)));
          c.addEventListener("click", () => select(o));
          chips.appendChild(c);
        });
        rel.appendChild(chips); panel.appendChild(rel);
      }
    }

    const actions = el("div", "tm-actions");
    if (n) {
      const f = el("button", "tm-btn", "Show in project grid ↓"); f.type = "button";
      f.addEventListener("click", () => filterGrid(e.name, e.test));
      actions.appendChild(f);
    }
    if (e.research && researchLink) {
      const r = el("a", "tm-btn", "Read the publication ↗"); r.href = researchLink; r.target = "_blank"; r.rel = "noreferrer noopener";
      actions.appendChild(r);
    }
    const ask = el("button", "tm-btn tm-btn-mini", "Ask Mini RETL ✦"); ask.type = "button";
    ask.dataset.ask = e.kind === "tech" ? `Where does he use ${e.name}?` : "What are his interests?";
    actions.appendChild(ask);
    panel.appendChild(actions);
  }

  /* ---------- project grid highlight ---------- */
  const grid = $("#project-grid");
  let note = null;
  function clearFilter() {
    projects.forEach(p => p.card.classList.remove("tech-dim"));
    note?.remove(); note = null;
  }
  function filterGrid(label, test) {
    clearFilter();
    const hit = projects.filter(test);
    projects.forEach(p => p.card.classList.toggle("tech-dim", !test(p)));
    note = el("div", "tech-filter-note");
    note.setAttribute("role", "status");
    note.append(el("span", null, `HIGHLIGHTING · ${label.toUpperCase()} · ${hit.length} OF ${projects.length}`));
    const x = el("button", null, "CLEAR ✕"); x.type = "button"; x.addEventListener("click", clearFilter);
    note.appendChild(x);
    grid.before(note);
    scrollTo($(".filter-row") || grid);
  }
  $$(".filter").forEach(b => b.addEventListener("click", clearFilter));

  window.addEventListener("retl:filter", e => { const d = e.detail; if (d?.label && d.test) filterGrid(d.label, d.test); });
  window.addEventListener("retl:tech", e => {
    const entry = entries.find(x => x.name.toLowerCase() === String(e.detail?.name || "").toLowerCase());
    if (!entry) return;
    select(entry); scrollTo($("#tech-map"));
  });
}
