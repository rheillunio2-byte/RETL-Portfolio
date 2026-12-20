/* Offline tests for api/mini-retl.js (no network, no real key). Run: npm test */
import assert from "node:assert/strict";
const { default: handler } = await import("../api/mini-retl.js");

const mkRes = () => { const r = { code: 200, headers: {}, body: null, setHeader(k, v) { r.headers[k] = v; }, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
let ipN = 0;
const call = async (over = {}, body = { message: "What is PhishLens?" }) => {
  const req = { method: "POST", headers: { "content-type": "application/json", host: "site.test", "x-forwarded-for": `10.0.0.${++ipN}`, ...(over.headers || {}) }, body, socket: {}, ...over, };
  if (over.headers) req.headers = { "content-type": "application/json", host: "site.test", "x-forwarded-for": `10.0.1.${++ipN}`, ...over.headers };
  const res = mkRes(); await handler(req, res); return res;
};
const realFetch = globalThis.fetch;
let seen = null;
const mockGemini = (impl) => { globalThis.fetch = async (url, init) => { seen = { url: String(url), init }; return impl(url, init); }; };
const ok = text => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) });
let n = 0; const t = async (name, fn) => { await fn(); n++; console.log("  ✓", name); };

console.log("api/mini-retl.js");
delete process.env.GEMINI_API_KEY;
await t("rejects non-POST (405)", async () => assert.equal((await call({ method: "GET" })).code, 405));
await t("rejects cross-origin browsers (403)", async () => assert.equal((await call({ headers: { origin: "https://evil.example" } })).code, 403));
await t("rejects non-JSON content type (415)", async () => assert.equal((await call({ headers: { "content-type": "text/plain" } })).code, 415));
await t("503 when no key is configured, and says nothing else", async () => { const r = await call(); assert.equal(r.code, 503); assert.deepEqual(r.body, { error: "unavailable" }); });

process.env.GEMINI_API_KEY = "test-key-not-real";
await t("400 on empty / oversized / non-string messages", async () => {
  for (const b of [{ message: "" }, { message: "x".repeat(241) }, { message: 42 }, null, { message: "hi", history: "nope" }]) assert.equal((await call({}, b)).code, 400);
});
await t("200 with a grounded request; key only in header, never in body or reply", async () => {
  mockGemini(async () => ok("PhishLens inspects URLs locally."));
  const r = await call({}, { message: "What is PhishLens?", history: [{ r: "u", t: "hi" }, { r: "b", t: "hello" }, { r: "x", t: "dropped" }] });
  assert.equal(r.code, 200); assert.equal(r.body.reply, "PhishLens inspects URLs locally.");
  assert.equal(seen.init.headers["x-goog-api-key"], "test-key-not-real");
  assert.ok(!seen.init.body.includes("test-key-not-real"));
  assert.ok(!JSON.stringify(r.body).includes("test-key"));
  const sent = JSON.parse(seen.init.body);
  assert.ok(sent.systemInstruction.parts[0].text.includes("PhishLens"), "grounding includes projects");
  assert.ok(sent.systemInstruction.parts[0].text.includes("Answer ONLY from the FACTS"));
  assert.equal(sent.contents.length, 3, "invalid history roles are dropped");
});
await t("502 (no upstream details leaked) when Gemini errors", async () => {
  mockGemini(async () => ({ ok: false, status: 500, json: async () => ({ error: "secret upstream detail" }) }));
  const r = await call(); assert.equal(r.code, 502); assert.deepEqual(r.body, { error: "upstream_error" });
});
await t("502 on an empty model reply", async () => { mockGemini(async () => ok("   ")); assert.equal((await call()).code, 502); });
await t("504 on timeout / network failure", async () => { mockGemini(async () => { throw new Error("boom"); }); assert.equal((await call()).code, 504); });
await t("429 after the per-IP limit, with Retry-After", async () => {
  mockGemini(async () => ok("ok"));
  const same = { headers: { "x-forwarded-for": "9.9.9.9" } };
  let last; for (let i = 0; i < 13; i++) { last = mkRes(); await handler({ method: "POST", headers: { "content-type": "application/json", host: "site.test", "x-forwarded-for": "9.9.9.9" }, body: { message: "hi" }, socket: {} }, last); }
  assert.equal(last.code, 429); assert.equal(last.headers["Retry-After"], "600");
});
globalThis.fetch = realFetch;
console.log(`\n${n} passed`);
