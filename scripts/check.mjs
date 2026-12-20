/* Repository sanity checks (no dependencies). Run: npm run check
   · every local asset referenced by index.html / the docs exists
   · the animated README + CONTRIBUTING headers exist and are real GIFs of sane size
   · api/_projects.json is in sync with index.html
   · no secrets-looking strings in shipped source */
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const fail = m => problems.push(m);
const read = p => readFileSync(join(root, p), "utf8");

// 1 · index.html local references (/art/..., /brand/..., /favicon.png, /src/...)
const html = read("index.html");
for (const m of html.matchAll(/(?:src|href|content)="(\/[^"#?]+)"/g)) {
  const p = m[1];
  if (p.startsWith("//") || p.startsWith("/api")) continue;
  const candidates = [join(root, "public", p), join(root, p)];
  if (!candidates.some(existsSync)) fail(`index.html references ${p}, which does not exist`);
}
// card links
for (const m of html.matchAll(/class="project-link" href="([^"]+)"/g)) if (!/^https:\/\//.test(m[1])) fail(`project link is not https: ${m[1]}`);

// 2 · docs: relative images + GIF headers
for (const doc of ["README.md", "CONTRIBUTING.md"]) {
  const md = read(doc);
  for (const m of md.matchAll(/(?:src="|\]\()((?:docs|public)\/[^"')\s]+)/g)) if (!existsSync(join(root, m[1]))) fail(`${doc} references missing file ${m[1]}`);
  if (!/^(<div[^>]*>\s*)?<(p|img)[^>]*>?[\s\S]{0,200}?docs\/assets\/retl-(readme|contributing)-header\.gif/.test(md.trimStart())) fail(`${doc} must start with its animated header`);
}
for (const [f, max] of [["docs/assets/retl-readme-header.gif", 3_000_000], ["docs/assets/retl-contributing-header.gif", 3_000_000]]) {
  const p = join(root, f);
  if (!existsSync(p)) { fail(`${f} is missing`); continue; }
  const b = readFileSync(p);
  if (!/^GIF89a/.test(b.subarray(0, 6).toString("latin1"))) fail(`${f} is not a GIF89a file`);
  if (b.length > max) fail(`${f} is ${(b.length / 1e6).toFixed(2)} MB (limit ${max / 1e6} MB)`);
  const frames = [...b.toString("latin1").matchAll(/\x21\xF9\x04/g)].length;
  if (frames < 8) fail(`${f} has only ${frames} frames; expected an animation`);
}

// 3 · grounding file in sync
const before = read("api/_projects.json");
execFileSync("node", [join(root, "scripts/extract-projects.mjs")], { stdio: "pipe" });
if (read("api/_projects.json") !== before) fail("api/_projects.json was out of date (it has been regenerated; commit it)");

// 4 · secrets
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".git") ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
for (const f of walk(join(root, "src")).concat(walk(join(root, "api")), [join(root, "index.html")])) {
  if (!/\.(js|jsx|html|json|css)$/.test(f)) continue;
  if (/AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9]{30,}|GEMINI_API_KEY\s*=\s*['"][^'"]+/.test(readFileSync(f, "utf8"))) fail(`possible secret in ${f.replace(root + "/", "")}`);
}
if (/import\.meta\.env\.[A-Z_]*(KEY|SECRET|TOKEN)/.test(walk(join(root, "src")).filter(f => /\.(js|jsx)$/.test(f)).map(f => readFileSync(f, "utf8")).join("\n"))) fail("frontend code reads a KEY/SECRET/TOKEN env var");

if (problems.length) { console.error("check failed:\n - " + problems.join("\n - ")); process.exit(1); }
console.log("check passed");
