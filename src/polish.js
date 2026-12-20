/* =====================================================================
   RETL · v3 polish layer
   · project tag chips (click = highlight that tag), live filter counts, "ask Mini RETL" per card
   · About tabs (Background / Interests / Off the clock)
   · Research "copy title", verification-code copy buttons
   ===================================================================== */
import "./v3.css";
import { readProjects } from "./projects.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const toast = msg => window.dispatchEvent(new CustomEvent("retl:toast", { detail: msg }));

async function copy(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg); }
  catch {
    const ta = el("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;top:0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(okMsg); } catch { toast("COULDN'T COPY"); }
    ta.remove();
  }
}

/* ---------- projects ---------- */
const projects = readProjects();
projects.forEach(p => {
  const info = $(".project-info", p.card), body = info?.firstElementChild;
  if (body) {
    const tags = el("div", "project-tags");
    tags.setAttribute("role", "group"); tags.setAttribute("aria-label", `${p.name} technology tags`);
    p.tags.forEach(t => {
      const b = el("button", "ptag", t); b.type = "button";
      b.setAttribute("aria-label", `Highlight projects tagged ${t}`);
      b.addEventListener("click", () => window.dispatchEvent(new CustomEvent("retl:filter", { detail: { label: t, test: x => x.tags.includes(t) } })));
      tags.appendChild(b);
    });
    if (p.live) {                      // green LIVE chip = link to the live demo
      const lv = el("a", "ptag ptag-live"); lv.href = p.live; lv.target = "_blank"; lv.rel = "noreferrer noopener";
      lv.innerHTML = '<i aria-hidden="true"></i>LIVE <span aria-hidden="true">↗</span>';
      lv.setAttribute("aria-label", `Open ${p.name} live demo (opens in a new tab)`);
      tags.prepend(lv);
    }
    body.appendChild(tags);
  }
  const actions = $(".project-actions", p.card);
  if (actions) {
    const ask = el("button", "project-ask"); ask.type = "button";
    ask.setAttribute("aria-label", `Ask Mini RETL about ${p.name}`); ask.title = "Ask Mini RETL";
    ask.dataset.ask = `Tell me about ${p.name}`;
    ask.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7z"/></svg>';
    actions.insertBefore(ask, $(".project-link", actions));
  }
});
// filter tab counts that actually reflect the grid
const pad = n => String(n).padStart(2, "0");
$$(".filter").forEach(btn => {
  const f = btn.dataset.filter;
  const n = f === "all" ? projects.length : projects.filter(p => p.domains.includes(f)).length;
  let span = $("span", btn);
  if (!span) { span = el("span"); btn.appendChild(span); }
  span.textContent = pad(n);
});

/* ---------- About tabs ---------- */
const tabs = $$(".ae-tab");
if (tabs.length) {
  const activate = (i, focus) => {
    tabs.forEach((t, j) => {
      const on = i === j, panel = document.getElementById(t.getAttribute("aria-controls"));
      t.classList.toggle("active", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      if (panel) { panel.hidden = !on; panel.classList.toggle("active", on); }
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => activate(i));
    t.addEventListener("keydown", e => {
      const k = e.key;
      if (k === "ArrowRight") { e.preventDefault(); activate((i + 1) % tabs.length, true); }
      else if (k === "ArrowLeft") { e.preventDefault(); activate((i - 1 + tabs.length) % tabs.length, true); }
      else if (k === "Home") { e.preventDefault(); activate(0, true); }
      else if (k === "End") { e.preventDefault(); activate(tabs.length - 1, true); }
    });
  });
  $$("[data-tech-topic]").forEach(b => b.addEventListener("click", () => window.dispatchEvent(new CustomEvent("retl:tech", { detail: { name: b.dataset.techTopic } }))));
}

/* ---------- Research + credentials ---------- */
$("#copy-title")?.addEventListener("click", () => copy($(".research-content h2")?.textContent.trim() || "", "TITLE COPIED"));
$$(".ach-verify").forEach(span => {
  const m = span.textContent.match(/VERIFY\s*·\s*(\S+)/);
  if (!m) return;
  const b = el("button", "ach-verify ach-copy"); b.type = "button";
  b.textContent = `VERIFY · ${m[1]} ⧉`;
  b.setAttribute("aria-label", `Copy verification code ${m[1]}`); b.title = "Copy verification code";
  b.addEventListener("click", () => copy(m[1], `CODE ${m[1]} COPIED`));
  span.replaceWith(b);
});
