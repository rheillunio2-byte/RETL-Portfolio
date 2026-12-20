/* Shared, tiny helper: read the project cards from the page.
   index.html stays the single source of truth for projects: the Technology Map,
   the tag chips and Mini RETL all derive from it, so adding a card updates them all. */
export const squash = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");

const ALIASES = {
  promptpilot: ["prompt pilot"],
  smartfileorganizerpro: ["smart file organizer", "file organizer", "smartfile", "file organiser"],
  commitquest: ["commit quest"],
  dayform: ["day form"],
  codeguardai: ["codeguard", "code guard"],
  saferouteph: ["safe route", "saferoute"],
  logiclab: ["logic lab"],
  apihub: ["api hub"],
  calcora: [],
  bughuntersimulator: ["bug hunter", "bughunter", "glitchwild", "glitch wild"]
};

export function readProjects(root = document) {
  return [...root.querySelectorAll(".project-card")].map(card => {
    const name = card.querySelector("h3")?.textContent.trim() || "";
    const type = card.querySelector(".project-type")?.textContent.trim() || "";
    const key = squash(name);
    return {
      card, name, key, type,
      tags: type.split("·").map(t => t.trim()).filter(Boolean),
      desc: card.querySelector(".project-info p")?.textContent.trim() || "",
      href: card.querySelector(".project-link")?.href || "",
      live: card.dataset.live || "",                       // live demo URL (data-live on the card)
      noRepo: card.dataset.norepo === "true",              // the card's link is the live site, no public repo link known
      featured: card.classList.contains("featured"),
      category: card.dataset.category || "",
      domains: (card.dataset.domains || "").split(/\s+/).filter(Boolean),
      status: card.dataset.status || (card.dataset.live ? "live" : ""),   // "live" only where an owner-supplied demo URL exists
      aliases: [key, ...(ALIASES[key] || []).map(squash)]
    };
  }).filter(p => p.name);
}
