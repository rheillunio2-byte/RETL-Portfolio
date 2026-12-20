/* =====================================================================
   RETL · GitHub helper
   One small fetch wrapper shared by the repo sync and the star counter:
   · session cache (10 min) so reloads and re-renders never re-hit the API
   · understands rate limiting (403/429 + x-ratelimit-remaining) and falls back
     to the last cached copy if there is one
   · never throws raw network errors at callers; they get { data } or { error }
   ===================================================================== */
export const OWNER = "rheillunio2-byte";
export const PORTFOLIO_REPO = `${OWNER}/RETL-Portfolio`;
const TTL = 10 * 60 * 1000;
const key = url => `retl-gh:${url}`;

const readCache = url => { try { return JSON.parse(sessionStorage.getItem(key(url)) || "null"); } catch { return null; } };
const writeCache = (url, data) => { try { sessionStorage.setItem(key(url), JSON.stringify({ t: Date.now(), data })); } catch { /* storage unavailable */ } };

/** @returns {Promise<{data?:any, stale?:boolean, error?:"rate-limit"|"network"|"http"|"parse", status?:number}>} */
export async function ghJSON(url, { ttl = TTL, timeout = 8000 } = {}) {
  const cached = readCache(url);
  if (cached && Date.now() - cached.t < ttl) return { data: cached.data };
  try {
    const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(timeout) });
    if (!res.ok) {
      const limited = res.status === 429 || (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0");
      if (cached) return { data: cached.data, stale: true, error: limited ? "rate-limit" : "http", status: res.status };
      return { error: limited ? "rate-limit" : "http", status: res.status };
    }
    const data = await res.json();
    writeCache(url, data);
    return { data };
  } catch (e) {
    if (cached) return { data: cached.data, stale: true, error: "network" };
    return { error: e instanceof SyntaxError ? "parse" : "network" };
  }
}

/** only ever link to this account's own repositories */
export const isOwnRepoUrl = u => { try { const x = new URL(u); return x.protocol === "https:" && x.hostname === "github.com" && x.pathname.toLowerCase().startsWith(`/${OWNER.toLowerCase()}/`); } catch { return false; } };
