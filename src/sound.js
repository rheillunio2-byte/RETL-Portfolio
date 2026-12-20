/* =====================================================================
   RETL · sound identity
   · 100% synthesized with Web Audio: zero audio files, ~0 KB of assets
   · OPT-IN: sound is off until the visitor chooses "Enter with sound" on the
     intro gate or flips the toggle in the top bar. The choice is remembered
     (localStorage) and can be changed at any time. Nothing ever autoplays, and
     reduced-motion visitors start silent.
   · Hard limits keep it clean: max 3 simultaneous voices, per-sound throttles,
     no sound on plain mouse movement
   ===================================================================== */

const MAX_GAIN = 0.6;                     // moderate level; a compressor keeps peaks clean
const MAX_VOICES = 3;
const finePointer = window.matchMedia("(pointer:fine)").matches;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const isReady = () => document.body.classList.contains("is-ready");

const PREF = "retl-sound";
const readPref = () => { try { return localStorage.getItem(PREF); } catch { return null; } };
const writePref = v => { try { localStorage.setItem(PREF, v); } catch { /* private mode */ } };
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const state = { on: !reducedMotion && readPref() === "on", vol: 1 };

/* ---------------------------------------------------------------- */
/* Audio engine (created lazily, inside a user gesture)             */
/* ---------------------------------------------------------------- */
let ctx = null, master = null, voices = 0, lastAny = 0;
const lastByName = Object.create(null);

function ensureContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    try { ctx = new AC(); } catch { return null; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 24; comp.ratio.value = 6;
    master = ctx.createGain();
    master.gain.value = state.vol * MAX_GAIN;
    master.connect(comp); comp.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}
const applyVolume = () => {
  if (master && ctx) master.gain.setTargetAtTime(state.vol * MAX_GAIN, ctx.currentTime, 0.02);
};

/** one enveloped oscillator voice */
function tone(c, { f, to, dur = 0.1, type = "sine", g = 0.3, at = 0, attack = 0.006 }) {
  if (voices >= MAX_VOICES) return;
  const t0 = c.currentTime + at, osc = c.createOscillator(), amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(g, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp); amp.connect(master);
  voices++;
  osc.onended = () => { voices = Math.max(0, voices - 1); osc.disconnect(); amp.disconnect(); };
  osc.start(t0); osc.stop(t0 + dur + 0.03);
}

/* the sound palette — soft, short, electronic */
const SOUNDS = {
  tick:    { gap: 60,   run: c => tone(c, { f: 1900, to: 1250, dur: 0.035, type: "triangle", g: 0.2 }) },
  hover:   { gap: 130,  run: c => tone(c, { f: 2300, to: 2700, dur: 0.028, g: 0.06 }) },
  click:   { gap: 45,   run: c => { tone(c, { f: 880, to: 520, dur: 0.055, type: "triangle", g: 0.26 }); tone(c, { f: 1700, dur: 0.03, g: 0.08, at: 0.004 }); } },
  nav:     { gap: 70,   run: c => { tone(c, { f: 520, to: 700, dur: 0.07, g: 0.24 }); tone(c, { f: 780, to: 1040, dur: 0.1, g: 0.16, at: 0.05 }); } },
  card:    { gap: 220,  run: c => tone(c, { f: 1250, to: 1650, dur: 0.06, g: 0.11 }) },
  open:    { gap: 120,  run: c => { tone(c, { f: 380, to: 920, dur: 0.17, g: 0.2 }); tone(c, { f: 1380, to: 1700, dur: 0.12, g: 0.07, at: 0.06 }); } },
  close:   { gap: 120,  run: c => tone(c, { f: 820, to: 360, dur: 0.15, g: 0.18 }) },
  send:    { gap: 80,   run: c => tone(c, { f: 640, to: 1080, dur: 0.075, type: "triangle", g: 0.22 }) },
  receive: { gap: 80,   run: c => { tone(c, { f: 990, dur: 0.07, g: 0.16 }); tone(c, { f: 1480, dur: 0.09, g: 0.12, at: 0.065 }); } },
  section: { gap: 1600, run: c => { tone(c, { f: 330, dur: 0.22, g: 0.07, attack: 0.04 }); tone(c, { f: 495, dur: 0.26, g: 0.05, at: 0.05, attack: 0.05 }); } },
  success: { gap: 400,  run: c => [523, 659, 784, 1047].forEach((f, i) => tone(c, { f, dur: 0.16, g: 0.2, at: i * 0.085 })) },
  on:      { gap: 150,  run: c => [600, 900, 1250].forEach((f, i) => tone(c, { f, dur: 0.09, g: 0.2, at: i * 0.06 })) },
  off:     { gap: 150,  run: c => { tone(c, { f: 900, to: 480, dur: 0.12, g: 0.2 }); } },
  glitch:  { gap: 250,  run: c => [0, 1, 2].forEach(i => tone(c, { f: 300 + Math.random() * 1800, to: 80 + Math.random() * 400, dur: 0.06, type: "square", g: 0.07, at: i * 0.05 })) },
  /* —— intro / welcome set —— */
  eyeOpen:    { gap: 1500, run: c => { tone(c, { f: 90, to: 260, dur: 0.55, g: 0.16, attack: 0.08 }); tone(c, { f: 1500, dur: 0.03, type: "square", g: 0.06, at: 0.02 }); tone(c, { f: 2200, to: 3200, dur: 0.28, g: 0.045, at: 0.2, attack: 0.05 }); } },
  microGlitch:{ gap: 500,  run: c => tone(c, { f: 1300, to: 380, dur: 0.035, type: "square", g: 0.035 }) },
  burst:      { gap: 300,  run: c => { tone(c, { f: 220, to: 1100, dur: 0.07, type: "square", g: 0.05 }); tone(c, { f: 1700, dur: 0.045, g: 0.05, at: 0.04 }); } },
  ready:      { gap: 800,  run: c => { tone(c, { f: 880, dur: 0.09, g: 0.12 }); tone(c, { f: 1320, dur: 0.16, g: 0.1, at: 0.08 }); } },
  dive:       { gap: 1000, run: c => { tone(c, { f: 900, to: 60, dur: 0.8, g: 0.2, attack: 0.03 }); tone(c, { f: 420, to: 40, dur: 0.65, g: 0.1, at: 0.06 }); } },
  logoForm:   { gap: 1000, run: c => { tone(c, { f: 200, to: 1500, dur: 0.9, type: "triangle", g: 0.09, attack: 0.1 }); [0.3, 0.5, 0.7].forEach((t, i) => tone(c, { f: 2000 + i * 500, dur: 0.05, g: 0.05, at: t })); } },
  logoLock:   { gap: 1000, run: c => { tone(c, { f: 130, to: 55, dur: 0.28, g: 0.22 }); tone(c, { f: 660, dur: 0.22, g: 0.09, at: 0.02 }); tone(c, { f: 990, dur: 0.3, g: 0.07, at: 0.09 }); } },
  flash:      { gap: 1000, run: c => { tone(c, { f: 120, to: 2400, dur: 0.4, type: "triangle", g: 0.12, attack: 0.04 }); tone(c, { f: 80, to: 40, dur: 0.35, g: 0.12, at: 0.18 }); } },
  scan:       { gap: 800,  run: c => { tone(c, { f: 180, to: 2600, dur: 0.85, type: "triangle", g: 0.12, attack: 0.05 }); [0.25, 0.45, 0.65].forEach((t, i) => tone(c, { f: 1800 + i * 600, dur: 0.04, g: 0.05, at: t })); } },
  open2:      { gap: 400,  run: c => { tone(c, { f: 500, to: 1200, dur: 0.12, g: 0.12 }); tone(c, { f: 1800, dur: 0.05, g: 0.06, at: 0.1 }); } },
  thud:       { gap: 250,  run: c => { tone(c, { f: 130, to: 42, dur: 0.26, g: 0.34 }); tone(c, { f: 600, to: 200, dur: 0.05, type: "square", g: 0.05 }); } },
  whoosh:     { gap: 400,  run: c => { tone(c, { f: 300, to: 2000, dur: 0.3, type: "triangle", g: 0.09, attack: 0.08 }); tone(c, { f: 2000, to: 260, dur: 0.32, type: "triangle", g: 0.07, at: 0.24, attack: 0.03 }); } },
  spark:      { gap: 70,   run: c => tone(c, { f: 2200 + Math.random() * 1200, to: 3600, dur: 0.07, g: 0.05 }) },
  riser:      { gap: 1500, run: c => { tone(c, { f: 150, to: 3400, dur: 1.25, type: "sawtooth", g: 0.07, attack: 0.7 }); tone(c, { f: 75, to: 300, dur: 1.2, g: 0.18, attack: 0.5 }); } },
  boom:       { gap: 1000, run: c => { tone(c, { f: 95, to: 32, dur: 0.75, g: 0.42 }); tone(c, { f: 2400, to: 160, dur: 0.2, type: "square", g: 0.09 }); tone(c, { f: 60, to: 28, dur: 0.9, g: 0.3, at: 0.04 }); } },
  pop:        { gap: 300,  run: c => { tone(c, { f: 420, to: 880, dur: 0.09, g: 0.16 }); tone(c, { f: 880, to: 1320, dur: 0.12, g: 0.1, at: 0.07 }); } },
  type:       { gap: 55,   run: c => tone(c, { f: 950 + Math.random() * 450, dur: 0.02, g: 0.05 }) },
  bubble:     { gap: 300,  run: c => { tone(c, { f: 700, to: 1050, dur: 0.07, g: 0.12 }); tone(c, { f: 1400, dur: 0.06, g: 0.07, at: 0.05 }); } },
  chime:      { gap: 400,  run: c => [1047, 1319, 1568].forEach((f, i) => tone(c, { f, dur: 0.14, g: 0.1, at: i * 0.07 })) },
  arrive:     { gap: 800,  run: c => [784, 1047, 1568].forEach((f, i) => tone(c, { f, dur: 0.18, g: 0.11, at: i * 0.09 })) },
  intro:   { gap: 1500, run: c => { tone(c, { f: 110, to: 440, dur: 0.6, g: 0.22, attack: 0.05 }); tone(c, { f: 880, dur: 0.5, g: 0.1, at: 0.34 }); tone(c, { f: 1320, dur: 0.55, g: 0.07, at: 0.48 }); } }
};

function play(name) {
  if (!state.on) return;
  const def = SOUNDS[name];
  if (!def) return;
  const now = performance.now();
  if (now - lastAny < 30) return;                                   // global anti-overlap
  if (now - (lastByName[name] || 0) < def.gap) return;              // per-sound throttle
  const c = ensureContext();
  if (!c) return;
  const fire = () => { lastAny = lastByName[name] = performance.now(); try { def.run(c); } catch { /* never let audio break the page */ } };
  if (c.state === "running") { fire(); return; }
  // autoplay policy: a suspended context may only be woken by a real, recent gesture — otherwise stay silent
  if (c.state === "suspended" && navigator.userActivation?.isActive) c.resume().then(fire).catch(() => {});
}

/* ---------------------------------------------------------------- */
/* Public API + the "press any key" gate                            */
/* ---------------------------------------------------------------- */
export const sfx = { play };
export const isSoundOn = () => state.on;

const toggles = new Set();
const syncToggles = () => toggles.forEach(b => {
  b.setAttribute("aria-pressed", String(state.on));
  b.setAttribute("aria-label", state.on ? "Sound on. Turn sound off" : "Sound off. Turn sound on");
  b.dataset.state = state.on ? "on" : "off";
  b.querySelector(".snd-t").textContent = state.on ? "SOUND ON" : "SOUND OFF";
});
/** turn sound on/off, remember it, and (when turning on) confirm with a soft cue */
export function setSound(on, { remember = true } = {}) {
  state.on = !!on;
  if (remember) writePref(on ? "on" : "off");
  if (on) { ensureContext(); setTimeout(() => play("on"), 40); }
  syncToggles();
}

function mountToggle() {
  const host = document.querySelector(".top-right");
  if (!host || host.querySelector(".sound-toggle")) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "sound-toggle"; b.dataset.sfx = "off";
  b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="snd-wave" d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg><span class="snd-t"></span>';
  b.addEventListener("click", () => setSound(!state.on));
  toggles.add(b);
  host.prepend(b);
  syncToggles();
}
mountToggle();

/**
 * Resolves when the intro may start. Audio is opt-in: with a stored "off" choice (or reduced
 * motion) this resolves immediately and nothing is shown. Otherwise a small gate offers
 * "Enter with sound" / "Enter silently". The click is the user gesture browsers require.
 */
export function whenAudioReady() {
  const boot = document.getElementById("boot");
  if (!boot || reducedMotion || readPref() === "off") return Promise.resolve();
  return new Promise(resolve => {
    const gate = document.createElement("div");
    gate.className = "audio-gate"; gate.setAttribute("role", "group"); gate.setAttribute("aria-label", "Sound preference");
    gate.innerHTML = '<span class="audio-gate__mark" aria-hidden="true"></span><b>RETL</b>' +
      '<span class="audio-gate__t">CHOOSE HOW TO ENTER</span>' +
      '<span class="audio-gate__row"><button type="button" class="audio-gate__btn" data-snd="on">Enter with sound</button>' +
      '<button type="button" class="audio-gate__btn audio-gate__btn--quiet" data-snd="off">Enter silently</button></span>' +
      '<span class="audio-gate__t audio-gate__t--hint">You can change this any time with the sound button.</span>';
    boot.appendChild(gate);
    const choose = on => {
      setSound(on);
      const fin = () => { gate.remove(); resolve(); };
      const c = on ? ensureContext() : null;
      c && c.state !== "running" ? c.resume().then(fin).catch(fin) : fin();
    };
    gate.addEventListener("click", e => {
      const b = e.target.closest("[data-snd]");
      if (b) choose(b.dataset.snd === "on");
    });
    gate.querySelector("[data-snd=on]").focus({ preventScroll: true });
  });
}

/* ---------------------------------------------------------------- */
/* Automatic interaction sounds (event delegation, no per-element JS)*/
/* ---------------------------------------------------------------- */
const CLICKABLE = "a[href],button,[role=button],[role=tab],summary";
const HOVERABLE = ".project-card,.button,.filter,.doing-card,.beyond-card,.ach-card,.extra-card,.tm-chip,.ae-tab,.social-links a,.text-link,#dock-host button,#dock-host [role=button],#dock-host a";

document.addEventListener("click", e => {
  const el = e.target.closest?.(CLICKABLE);
  if (!el || el.disabled || el.closest("[data-sfx=off]")) return;
  let name = el.dataset.sfx;
  if (!name) {
    if (el.closest("#dock-host")) name = "nav";
    else if (el.matches("[data-cert]")) name = "open";
    else if (el.matches(".lb-close")) name = "close";
    else if (el.matches(".project-link,.project-ask,.extra-card")) name = "card";
    else if (el.matches(".top-github,.brand,.back-top,.scroll-cue,[href^='#']")) name = "nav";
    else name = "click";
  }
  play(name);
}, { capture: true, passive: true });

if (finePointer) {
  let lastEl = null;
  document.addEventListener("pointerover", e => {
    if (!isReady() || e.pointerType === "touch") return;
    const el = e.target.closest?.(HOVERABLE);
    if (!el || el === lastEl || el.contains(e.relatedTarget)) return;
    lastEl = el;
    play(el.matches(".project-card") ? "card" : "hover");
  }, { passive: true });
  document.addEventListener("pointerout", e => { if (lastEl && !lastEl.contains(e.relatedTarget)) lastEl = null; }, { passive: true });
}

// section transitions — very soft and rate-limited
let firstSection = true;
window.addEventListener("retl:section", () => {
  if (firstSection) { firstSection = false; return; }
  if (isReady()) play("section");
});
window.addEventListener("retl:contact-sent", () => play("success"));

