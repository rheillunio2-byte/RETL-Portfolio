/* Builds api/_projects.json from index.html + src/project-details.js, so the optional
   serverless Mini RETL function is grounded in exactly what the portfolio says.
   Runs automatically before `npm run build` (see package.json "prebuild"). */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const { DETAILS } = await import(pathToFileURL(join(root, "src/project-details.js")).href);
const squash = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const text = s => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const cards = [...html.matchAll(/<article class="project-card([^"]*)"([^>]*)>([\s\S]*?)<\/article>/g)];
const projects = cards.map(([, cls, attrs, inner]) => {
  const attr = n => attrs.match(new RegExp(`${n}="([^"]*)"`))?.[1] || "";
  const name = text(inner.match(/<h3>([\s\S]*?)<\/h3>/)?.[1] || "");
  const href = inner.match(/class="project-link" href="([^"]+)"/)?.[1] || "";
  const d = DETAILS[squash(name)] || {};
  const live = attr("data-live");
  return {
    name,
    type: text(inner.match(/class="project-type">([\s\S]*?)<\/span>/)?.[1] || ""),
    description: text(inner.match(/<\/h3><p>([\s\S]*?)<\/p>/)?.[1] || ""),
    featured: /\bfeatured\b/.test(cls),
    domains: attr("data-domains").split(/\s+/).filter(Boolean),
    repository: attr("data-norepo") === "true" ? "" : href,
    liveDemo: live,
    status: attr("data-status") || (live ? "live" : ""),
    features: d.features || [], limitations: d.limits || [], notes: d.note || ""
  };
}).filter(p => p.name);

if (!projects.length) { console.error("extract-projects: no project cards found in index.html"); process.exit(1); }
writeFileSync(join(root, "api/_projects.json"), JSON.stringify({ generatedFrom: "index.html", projects }, null, 2) + "\n");
console.log(`extract-projects: ${projects.length} projects -> api/_projects.json`);
