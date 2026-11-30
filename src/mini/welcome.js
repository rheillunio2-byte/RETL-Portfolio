/* =====================================================================
   RETL · welcome scene
   Robot eye dives in → RETL logo forms → a hologram scan builds chibi Rheil
   on a neon grid (cinematic bars, boot-progress HUD), he waves and talks, pulls
   up a boot-log terminal, summons his projects as orbiting holo-cards, then a
   riser builds and he glitches away. intro.js continues into the portfolio and the same
   character glitches in at the bottom-right as the chatbot
   (mini-retl.js listens for "retl:mini-appear").
   ── Edit the words in PAGES / TERM below ──
   ===================================================================== */
import "./welcome.css";
import { chibiSVG, ensureChibiDefs } from "./chibi.js";
import { sfx } from "../sound.js";

const PAGES = [
  ["Hey! I'm Rheil.", "Welcome to the zone of my portfolio."],
  ["CS student at USTP. I build software, AI tools and a bit of research.", "Let me pull up my files…"],
  ["Ready? Let's explore.", "I'll be down in the corner if you need me."]
];
const LINES = PAGES.flat();
const HINT = "ask me anything · I'll be down here ↘";
const GLYPHS = ["{ }", "</>", "01", "=>", "AI", "py", "js", "ts", "[ ]", "fn()", "::", "#"];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** boot-log lines (counts are read from the page so they stay true) */
const termLines = () => {
  const n = document.querySelectorAll(".project-card").length, live = document.querySelectorAll(".project-card[data-live]").length;
  return [
    ["whoami", "rheil.evans.lunio // RETL"],
    ["role", "cs student · developer · researcher"],
    ["stack", "python · js · ts · react"],
    ["projects", `${n} built · ${live} live`],
    ["research", "1 published ✓"]
  ];
};

/** @returns {Promise<void>} resolves when the character has glitched out */
export function playWelcome(bootRoot) {
  return new Promise(resolve => {
    ensureChibiDefs();
    const wz = document.createElement("div");
    wz.className = "wz"; wz.dataset.mood = "idle";
    wz.innerHTML = `<div class="wz-bg" aria-hidden="true"><div class="wz-floor"></div><div class="wz-particles"></div></div>
      <div class="wz-glow" aria-hidden="true"></div><div class="wz-vig" aria-hidden="true"></div><div class="wz-grain" aria-hidden="true"></div>
      <div class="wz-bars" aria-hidden="true"><i></i><i></i></div>
      <div class="wz-prog" aria-hidden="true"><span class="wz-prog-t">INITIALIZING RETL WORLD</span><div class="wz-prog-bar"><i></i></div><b>0%</b></div>
      <div class="wz-stage">
        <div class="wz-bubble" aria-hidden="true"><span class="wz-name">RHEIL // RETL</span><p class="wz-text"></p><span class="wz-hint"></span></div>
        <div class="wz-hero" aria-hidden="true">
          <div class="wz-orbit"></div>
          <span class="wz-shock"></span>
          <svg class="wz-ring" viewBox="0 0 200 200"><circle class="r1" cx="100" cy="100" r="96"/><circle class="r2" cx="100" cy="100" r="82"/></svg>
          <span class="wz-tag wz-tag-l">ROLE // DEVELOPER · RESEARCHER</span>
          <span class="wz-tag wz-tag-r"><i></i>STATUS // ONLINE</span>
          <div class="wz-chibi">${chibiSVG("full")}<span class="wz-beam"></span></div>
          <div class="wz-term"><div class="wz-term-bar"><i></i><i></i><i></i><span>retl@zone ~ boot</span></div><div class="wz-term-body"></div></div>
        </div>
      </div>
      <p class="wz-sr" role="status">${LINES.join(" ")}</p>
      <button class="wz-skip" type="button">SKIP ›</button>`;
    bootRoot.appendChild(wz);
    bootRoot.classList.add("is-welcome");

    const textEl = wz.querySelector(".wz-text"), hintEl = wz.querySelector(".wz-hint"), chibi = wz.querySelector(".wz-chibi");
    const termEl = wz.querySelector(".wz-term"), termBody = wz.querySelector(".wz-term-body");
    const timers = new Set();
    let ended = false, glitching = false;
    const T = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    const mood = m => { wz.dataset.mood = m; };
    const hop = () => { wz.classList.remove("is-jump"); void wz.offsetWidth; wz.classList.add("is-jump"); };
    const progBar = wz.querySelector(".wz-prog-bar i"), progNum = wz.querySelector(".wz-prog b"), progTxt = wz.querySelector(".wz-prog-t");
    const prog = (n, label) => { progBar.style.width = n + "%"; progNum.textContent = n + "%"; if (label) progTxt.textContent = label; };
    const impact = () => {                                           // landing: shockwave ring + camera shake + thud
      wz.classList.remove("shock"); void wz.offsetWidth; wz.classList.add("shock");
      sfx.play("thud");
    };

    // orbiting holo-cards built from the real project cards (live ones first)
    const orbit = wz.querySelector(".wz-orbit");
    (() => {
      const cards = [...document.querySelectorAll(".project-card")].map(c => ({ name: c.querySelector("h3")?.textContent.trim(), live: !!c.dataset.live }))
        .filter(c => c.name).sort((a, b) => b.live - a.live).slice(0, 8);
      cards.forEach((c, i) => {
        const el = document.createElement("div"); el.className = "wz-card";
        el.style.cssText = `--a:${(360 / cards.length) * i}deg;animation-delay:${i * 90}ms`;
        const inner = document.createElement("div"); inner.className = "wz-card-in" + (c.live ? " is-live" : "");
        const b = document.createElement("b"); b.textContent = c.name;
        const sm = document.createElement("small"); sm.textContent = c.live ? "● LIVE" : "PROJECT";
        inner.append(b, sm); el.appendChild(inner); orbit.appendChild(el);
      });
    })();

    // floating code glyphs
    const bits = wz.querySelector(".wz-particles");
    for (let i = 0; i < 18; i++) {
      const b = document.createElement("span");
      b.textContent = GLYPHS[i % GLYPHS.length];
      b.style.cssText = `left:${(i * 53 + Math.random() * 30) % 100}%;animation-duration:${7 + Math.random() * 6}s;animation-delay:${-Math.random() * 10}s;font-size:${10 + Math.random() * 6}px;--c:${i % 3 ? "#8fd0ff" : "#c5a2ff"}`;
      bits.appendChild(b);
    }

    // eyes follow the pointer; background drifts for depth
    const onMove = e => {
      const r = chibi.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .35), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300);
      wz.style.setProperty("--ex", ((dx / d) * 2.6 * k).toFixed(2)); wz.style.setProperty("--ey", ((dy / d) * 2.2 * k).toFixed(2));
      wz.style.setProperty("--px", ((e.clientX / innerWidth - .5) * 2).toFixed(2)); wz.style.setProperty("--py", ((e.clientY / innerHeight - .5) * 2).toFixed(2));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    function typeLine(text, done) {
      let i = 0;
      const base = textEl.textContent;
      wz.classList.add("is-talking");
      const step = () => {
        if (ended) return;
        i++; textEl.textContent = base + text.slice(0, i);
        if (i % 2 === 1) sfx.play("type");
        if (i < text.length) T(step, 16 + Math.random() * 12);
        else { wz.classList.remove("is-talking"); done(); }
      };
      step();
    }
    function sayPage(n, next) {
      textEl.textContent = "";
      if (n > 0) sfx.play("bubble");
      const [l1, l2] = PAGES[n];
      mood(n === 1 ? "idle" : "happy"); if (n !== 1) hop();
      typeLine(l1, () => T(() => {
        textEl.textContent += "\n"; mood("happy");
        typeLine(l2, () => T(next, n === 0 ? 600 : 220));
      }, 220));
    }

    // boot-log terminal: types each command, prints its output
    function runTerminal(done) {
      termEl.classList.add("show"); sfx.play("open2");
      const lines = termLines(); let li = 0;
      const nextLine = () => {
        if (ended) return;
        if (li >= lines.length) { sfx.play("chime"); T(done, 250); return; }
        const [cmd, out] = lines[li++];
        const row = document.createElement("div"); row.className = "wz-term-l";
        const p = document.createElement("b"); p.textContent = "›";
        const c = document.createElement("span"); c.className = "c";
        const o = document.createElement("span"); o.className = "o";
        row.append(p, c, o); termBody.appendChild(row);
        let i = 0;
        const typeCmd = () => {
          if (ended) return;
          i++; c.textContent = cmd.slice(0, i);
          if (i % 2) sfx.play("type");
          if (i < cmd.length) T(typeCmd, 34);
          else T(() => { o.textContent = out; sfx.play("bubble"); T(nextLine, 170); }, 120);
        };
        typeCmd();
      };
      nextLine();
    }

    function glitchOut(fast) {
      if (glitching) return; glitching = true;
      timers.forEach(clearTimeout); timers.clear();
      wz.classList.remove("is-talking", "is-wave");
      sfx.play("glitch"); if (!fast) sfx.play("boom"); mood("surprised");
      ["a", "b"].forEach(k => { const c = document.createElement("div"); c.className = `wz-slice s-${k}`; c.innerHTML = chibi.innerHTML; chibi.appendChild(c); });
      wz.classList.add("is-glitch");
      T(() => sfx.play("glitch"), 260);
      T(() => { wz.classList.add("is-out"); }, fast ? 260 : 700);
      T(finish, fast ? 520 : 980);
    }

    function finish() {
      if (ended) return; ended = true;
      timers.forEach(clearTimeout); timers.clear();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey, true);
      wz.remove(); bootRoot.classList.remove("is-welcome");
      resolve();
    }

    const onKey = e => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); glitchOut(true); }
    };
    window.addEventListener("keydown", onKey, true);
    wz.querySelector(".wz-skip").addEventListener("click", () => glitchOut(true));
    wz.addEventListener("click", e => { if (!e.target.closest(".wz-skip")) glitchOut(true); });

    /* ---- the script ---- */
    sfx.play("glitch"); sfx.play("scan");
    wz.classList.add("is-scan");                                   // hologram scan builds him top → bottom
    mood("surprised"); prog(8);
    T(() => prog(20), 500);
    T(() => { impact(); sfx.play("pop"); mood("happy"); wz.classList.add("is-wave", "show-tags"); hop(); prog(30, "LOADING PERSONALITY"); }, 950);
    T(() => sayPage(0, () => {
      wz.classList.remove("is-wave"); mood("wink"); sfx.play("chime"); prog(48, "MOUNTING FILES");
      T(() => {
        let pending = 2;
        const join = () => { if (--pending === 0) {
          // terminal folds away, his projects orbit in
          termEl.classList.remove("show"); wz.classList.add("tags-off"); sfx.play("whoosh"); prog(82, "PROJECTS ONLINE");
          T(() => { wz.classList.add("show-orbit"); for (let i = 0; i < 5; i++) T(() => sfx.play("spark"), 120 + i * 110); }, 350);
          T(() => sayPage(2, () => {
            mood("wink"); sfx.play("chime"); wz.classList.add("is-wave"); prog(100, "WORLD READY");
            T(() => { hintEl.textContent = HINT; hintEl.classList.add("show"); }, 150);
            T(() => sfx.play("riser"), 250);                         // tension builds…
            T(() => glitchOut(false), 1500);                         // …boom + glitch
          }), 950);
        } };
        T(() => { runTerminal(() => { prog(70, "SYSTEM CHECK"); join(); }); }, 900);   // terminal opens while he's still talking
        sayPage(1, join);
      }, 450);
    }), 1350);
  });
}
