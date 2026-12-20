/* =====================================================================
   Mini RETL · knowledge base
   ---------------------------------------------------------------------
   Everything Mini RETL "knows" lives here or is read live from the page.
   · PROFILE / ACHIEVEMENTS / RESEARCH are copied from the portfolio content.
   · Projects are read from the project cards in the DOM at question time,
     so adding a card in index.html teaches Mini RETL about it automatically.
   · Nothing is invented: when a question is outside this data, Mini RETL
     says so and points to a real way to reach RETL.
   Replies are plain objects: { text, chips?, actions?, mood?, confident, topic }
   ===================================================================== */

import { readProjects as readProjectsRaw } from "../projects.js";

import { EMAIL, GITHUB, REPO, PROFILE, RESEARCH, ACHIEVEMENTS } from "./facts.js";
export { PROFILE, RESEARCH, ACHIEVEMENTS };

/** what each technology on the toolkit list is tied to besides project cards (all from the README / site copy) */
export const PORTFOLIO_NOTES = {
  react: "It also powers the interactive islands on this very portfolio (React 19).",
  vite: "This portfolio is built and bundled with Vite 6.",
  javascript: "This portfolio's logic is hand-written vanilla JavaScript (ES modules).",
  html: "This portfolio's pages are hand-written HTML.",
  css: "This portfolio's styling is hand-written CSS.",
  github: "The portfolio's source lives on GitHub, and the Projects section syncs live with public repositories."
};

/** extra facts taken from each project's live site (keyed by squashed project name) */
const EXTRA = {
  phishlens: "It runs entirely in your browser: it parses the URL, checks structural signals (raw IPs, punycode, shorteners, look-alike wording and more) and adds weighted rules into a 0 to 100 risk score, explaining every signal. It never opens the page or queries DNS/WHOIS, so a low score is not a guarantee of safety.",
  papertrail: "The live site describes it as a place to collect papers, map citations, and explore questions worth asking.",
  dayform: "Its planners cover academic, workout, meals, habits & routines, and tasks & events, with reusable templates. Data stays in your browser (local storage).",
  logiclab: "On its live site it's billed as a Digital Logic Studio.",
  apihub: "Its live tagline: Discover. Test. Integrate."
};

const SECTIONS = [
  ["home", "Home", /\b(home|hero)\b/],
  ["about", "About", /\babout\b/],
  ["projects", "Projects", /\b(projects?|work|reel)\b/],
  ["stack", "Toolkit", /\b(toolkit|tech(nolog(y|ies))?|stack|workbench)\b/],
  ["journey", "Journey", /\b(journey|timeline|milestones?)\b/],
  ["achievements", "Achievements", /\b(achievements?|certificates?|certs?)\b/],
  ["research", "Research", /\b(research|publication|paper)\b/],
  ["contact", "Contact", /\b(contact|form|email)\b/]
];
const SECTION_DESC = {
  home: "the hero: RETL's emblem, headline, and the quick facts (location, focus, local time).",
  about: "the About section: who RETL is, the holographic developer card, and a few interactive tabs about background, interests and off-the-clock life.",
  projects: "Selected Work: the project cards (filter them, or hit the ✦ on a card to ask me about it) plus live-synced GitHub repositories.",
  stack: "the Toolkit: the tech logos and the Technology Map. Pick a technology and I'll show which projects use it.",
  journey: "the Journey timeline: TESDA NC II, Computer Science at USTP, the published research, and the Google community events.",
  achievements: "Achievements: the certificate folder (drag one out, click to zoom) and credentials with their verification codes.",
  research: "the Research section: the published blood pressure transition study and its ResearchGate link.",
  contact: "Contact: the email, the message form, and social links."
};

/* ---------------------------------------------------------------- */
/* helpers                                                          */
/* ---------------------------------------------------------------- */
const norm = s => ` ${String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9/+#.\s]/g, " ").replace(/\s+/g, " ").trim()} `;
const squash = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
const list = items => items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);

/** read the project cards straight from the page (see src/projects.js) */
export const readProjects = root => readProjectsRaw(root);

export function techUsage(tech, projects) {
  const t = tech.toUpperCase();
  return projects.filter(p => p.tags.some(x => x.toUpperCase() === t));
}

const projectChip = p => `Tell me about ${p.name}`;
const goAct = (id, label) => ({ label: label || `Go to ${SECTIONS.find(s => s[0] === id)?.[1] || id}`, go: id });
const linkAct = (label, href) => ({ label, href });

/* ---------------------------------------------------------------- */
/* intents                                                          */
/* ---------------------------------------------------------------- */
const DEFAULT_CHIPS = ["Who is RETL?", "What projects has he built?", "Tell me about PromptPilot", "What research has he published?", "What are his achievements?", "How can I contact him?"];

const DOMAIN_NAMES = { ai: "AI & ML", security: "Cybersecurity", devtools: "Developer Tools", productivity: "Productivity", edu: "Education & Research", ph: "Philippine-focused" };
/** which project category (if any) a question is about */
const domainKey = q => /\b(productivity|organi[sz]e\w*|planner|planning)\b/.test(q) ? "productivity"
  : /\b(developer tools?|dev tools?|devtools|tools? for developers)\b/.test(q) ? "devtools"
  : /\b(education\w*|learning|students?|teach\w*|study|school projects?)\b/.test(q) && /\b(projects?|tools?|apps?)\b/.test(q) ? "edu"
  : /\b(philippines?|filipino|pinoy|local|disaster|evacuat\w*|typhoon|flood\w*)\b/.test(q) && /\b(projects?|tools?|apps?|solutions?)\b/.test(q) ? "ph" : "";
const reply = (topic, text, extra = {}) => ({ topic, text, confident: true, mood: "happy", ...extra });

function projectDetail(p, ctx) {
  const openers = [`Ah, ${p.name}!`, `${p.name}: good pick.`, `Let me tell you about ${p.name}.`, `${p.name} coming right up.`];
  const tagLine = p.tags.length ? ` It's tagged ${list(p.tags.map(t => t.toLowerCase()))}.` : "";
  const feat = p.featured ? " It's one of the featured projects on this page." : "";
  const extra = EXTRA[p.key] ? ` ${EXTRA[p.key]}` : "";
  ctx.lastProject = p;
  const rel = ctx.projects.filter(x => x !== p && x.tags.some(t => p.tags.includes(t) && !/^(WEB|OTHER)$/i.test(t))).slice(0, 2);
  const chips = [p.live ? "Is there a live demo?" : "Show me the repo", ...rel.map(projectChip), "What else has he built?"].slice(0, 4);
  const acts = [];
  if (p.live) acts.push(linkAct(`Open live demo ↗`, p.live));
  if (!p.noRepo) acts.push(linkAct(`${p.name} repo ↗`, p.href));
  acts.push({ label: "Open details", project: p.key });
  acts.push(goAct("projects", "See it in Projects"));
  return reply("project", `${pick(openers, hash(p.name))} ${p.desc}${tagLine}${feat}${extra}${p.live ? " It has a live demo." : ""}`, { mood: "happy", chips, actions: acts });
}

const INTENTS = [
  /* ---------- small talk ---------- */
  { id: "greeting", test: q => /^\s*(hi|hello|hey|heya|yo|sup|hola|kumusta|musta|good (morning|afternoon|evening))\b/.test(q) && q.trim().split(" ").length <= 5 ? 9 : 0,
    run: () => reply("greeting", "Hey there! 👋 I can talk about RETL's projects, research, tech, achievements, or how to get in touch. What are you curious about?", { chips: DEFAULT_CHIPS.slice(0, 4), mood: "happy" }) },
  { id: "thanks", test: q => /\b(thanks|thank you|thankyou|salamat|ty|cheers|appreciate)\b/.test(q) ? 9 : 0,
    run: () => reply("thanks", "Anytime! If something else piques your curiosity, I'm right here. Otherwise, the Projects section is where the fun stuff lives.", { chips: ["What projects has he built?", "How can I contact him?"], mood: "wink" }) },
  { id: "bye", test: q => /\b(bye|goodbye|see you|see ya|cya|gotta go|later)\b/.test(q) ? 9 : 0,
    run: () => reply("bye", "See you around! I'll be down here in the corner if you need me. ✦", { mood: "happy" }) },
  { id: "bot", test: q => /\b(are you (an? )?(ai|bot|robot|real|human|chatgpt|gemini)|what are you|who are you|who made you|llm|how do you work|are you smart)\b/.test(q) ? 9 : 0,
    run: () => reply("bot", "I'm Mini RETL, a little guide character. To be upfront: I'm not a live AI model. I'm a scripted assistant that answers from what's actually on this portfolio (and I read the project cards live), so I won't make things up. If I don't know something, I'll say so.", { chips: ["Who is RETL?", "What can you do?"], mood: "wink" }) },
  { id: "help", test: q => /\b(help|what can you do|what can i ask|what do you know|options|menu)\b/.test(q) ? 8 : 0,
    run: () => reply("help", "Ask me about:\n• who RETL is\n• his projects (try a name!)\n• languages & tools\n• the published research\n• achievements & certificates\n• collaboration & contact\n• where things are on this page\n\nI can also take you to any section.", { chips: DEFAULT_CHIPS }) },
  { id: "joke", test: q => /\b(joke|funny|make me laugh|fun fact|pun)\b/.test(q) ? 9 : 0,
    run: (q) => reply("joke", pick(["Why do programmers prefer dark mode? Because light attracts bugs. 🐛 (Fitting: this portfolio is dark mode only.)", "A SQL query walks into a bar, sees two tables, and asks: \"Can I join you?\"", "There are 10 kinds of people: those who understand binary and those who don't."], hash(q) + Date.now() % 3), { mood: "wink", chips: ["Tell me about Bug Hunter Simulator", "Who is RETL?"] }) },

  /* ---------- navigation / awareness ---------- */
  { id: "where", test: q => /\b(where am i|what am i (looking at|seeing)|what is this (section|part|page)|what('?s)? this section|explain this (section|part))\b/.test(q) ? 9 : 0,
    run: (q, ctx) => {
      const sec = ctx.section || "home";
      return reply("where", `Right now you're looking at ${SECTION_DESC[sec] || SECTION_DESC.home}`, { actions: [goAct(sec, "Jump back there")], chips: DEFAULT_CHIPS.slice(0, 3) });
    } },
  { id: "navigate", test: q => {
      const verb = /\b(go to|take me|show me|jump to|scroll to|navigate|bring me|open|where('?s| is) the)\b/.test(q);
      const sec = SECTIONS.find(s => s[2].test(q));
      return verb && sec ? 9 : 0;
    },
    run: q => {
      const sec = SECTIONS.find(s => s[2].test(q));
      return reply("navigate", `On it, heading to ${sec[1]}.`, { navigate: sec[0], actions: [goAct(sec[0], `Go to ${sec[1]}`)], mood: "surprised" });
    } },

  { id: "private", test: q => /\b(salary|income|how much (does|do) (he|you) (earn|make)|age|how old|birthday|birthdate|born|address|home address|girlfriend|boyfriend|relationship|married|religion|family|parents|siblings|password|rate per hour|hourly rate)\b/.test(q) ? 9 : 0,
    run: () => reply("private", `That's not something I have, and it's not something a portfolio guide should guess at. I only know what's published here. If you need to ask RETL directly, ${EMAIL} is the way.`, { mood: "thinking", chips: ["Who is RETL?", "How can I contact him?"], actions: [linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Hello%20RETL`)] }) },

  /* ---------- identity ---------- */
  { id: "who", test: q => /\b(who is|who s|who are|about (him|retl|rheil|the (owner|dev|developer))|tell me about (him|retl|rheil|yourself|the dev)|introduce|bio|background|rheil evans|lunio)\b/.test(q) ? 7 : 0,
    run: () => reply("who", `RETL stands for ${PROFILE.name}: a Computer Science student at ${PROFILE.school}, based in ${PROFILE.city}. He builds practical software across web development, Python tools, AI-assisted workflows and interactive apps, and he writes research too. His motto here: "${PROFILE.tagline}"`, {
      chips: ["What projects has he built?", "What research has he published?", "What are his interests?"],
      actions: [goAct("about", "Read the About section")] }) },
  { id: "education", test: q => /\b(school|university|ustp|student|course|degree|education|college|study|studying|studies|campus)\b/.test(q) && !/research|publish/.test(q) ? 6 : 0,
    run: () => reply("education", `RETL is a Computer Science student at ${PROFILE.school} in ${PROFILE.city}. Before university he earned a TESDA National Certificate II in Computer Systems Servicing, a technical grounding in how computers and systems really work.`, {
      chips: ["Tell me about the TESDA certificate", "What are his achievements?"], actions: [goAct("journey", "See the Journey")] }) },
  { id: "location", test: q => /\b(where (is he|does he live|are you from|is he based|is he from)|based|located|location|lives?|live in|time zone|timezone|what time|cagayan|philippines|country|city)\b/.test(q) && !/\bwhere am i\b/.test(q) ? 6 : 0,
    run: () => {
      let t = ""; try { t = new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" }).format(new Date()); } catch { /* ignore */ }
      return reply("location", `RETL is based in ${PROFILE.city}.${t ? ` It's ${t} there right now (Philippine Time).` : ""} There's a live clock in the hero if you want to peek.`, { chips: ["How can I contact him?", "Is he open to opportunities?"] });
    } },
  { id: "stats", test: q => /\b(how many (repos|repositories|projects|stars|demos)|repo count|stats|numbers)\b/.test(q) ? 7 : 0,
    run: (q, ctx) => {
      const n = ctx.projects.length, live = ctx.projects.filter(p => p.live).length;
      const synced = document.querySelector("#github-status")?.textContent.match(/^(\d+) public repositories/)?.[1];
      return reply("stats", `The Projects section features ${n} curated projects, ${live} of them with a linked live demo, plus 1 published research paper.${synced ? ` GitHub sync currently reports ${synced} public repositories.` : " The total repository count needs the GitHub sync, which isn't available right now, so I won't guess it."}`, { actions: [linkAct("Browse all repos ↗", `${GITHUB}?tab=repositories`)], chips: ["What projects has he built?", "Which projects are live?"] });
    } },

  /* ---------- work ---------- */
  { id: "project-detail", test: (q, ctx) => ctx.projects.some(p => p.aliases.some(a => a.length >= 4 && squash(q).includes(a))) ? 12 : 0,
    run: (q, ctx) => {
      const sq = squash(q);
      const p = ctx.projects.find(x => x.aliases.some(a => a.length >= 4 && sq.includes(a)));
      return projectDetail(p, ctx);
    } },
  { id: "project-followup", test: (q, ctx) => ctx.lastProject && /\b(repo|repository|link|source|code|github|more|tell me more|details?|open (it|that)|where can i (see|find|try) it|demo|live|try it|website|site)\b/.test(q) && !/\b(his|contact|email)\b/.test(q) && ctx.lastTopic === "project" ? 8 : 0,
    run: (q, ctx) => {
      const p = ctx.lastProject, wantsLive = /demo|live|try|website|site/.test(q);
      const acts = [];
      if (p.live) acts.push(linkAct("Open live demo ↗", p.live));
      if (!p.noRepo) acts.push(linkAct(`${p.name} repo ↗`, p.href));
      const text = wantsLive
        ? (p.live ? `Yes, ${p.name} is live. Here's the demo${p.noRepo ? "" : ", and the repository too"}.` : `I don't have a live-demo link for ${p.name} on this portfolio, but the repository is the best place to start.`)
        : `Here you go. ${p.desc}${EXTRA[p.key] ? " " + EXTRA[p.key] : ""}`;
      return reply("project", text, { actions: acts.length ? acts : [linkAct(`${p.name} ↗`, p.href)], chips: ["What else has he built?", "Which projects are live?"] });
    } },
  { id: "featured", test: q => /\b(best|favou?rite|featured|top project|proudest|proud of|flagship|highlight|most impressive|recommend)\b/.test(q) && /\b(project|work|built|made|app)\b/.test(q) ? 8 : 0,
    run: (q, ctx) => {
      const f = ctx.projects.filter(p => p.featured);
      return reply("featured", f.length
        ? `I'm not going to rank RETL's children, but the cards marked Featured are ${list(f.map(p => p.name))}. ${f.map(p => `${p.name}: ${lc1(p.desc)}`).join(" ")}`
        : "I don't have a \"best\" pick on record, but the Projects section is the place to judge for yourself.",
        { chips: f.map(projectChip), actions: [goAct("projects")] });
    } },
  { id: "projects", test: q => /\b(projects?|built|build|made|make|developed|develop|created|apps?|applications?|work|portfolio work|repos?|repositories|shipped|ship)\b/.test(q) ? 5 : 0,
    run: (q, ctx) => {
      const names = ctx.projects.map(p => p.name);
      return reply("projects", `There are ${names.length} highlighted projects here: ${list(names)}. They span web apps, Python tools, AI workflows, and a couple of games. Name one and I'll tell you more!`, {
        chips: ctx.projects.slice(0, 4).map(projectChip), actions: [goAct("projects"), linkAct("All repos on GitHub ↗", `${GITHUB}?tab=repositories`)] });
    } },
  { id: "ai", test: q => /\b(ai|artificial intelligence|gemini|llm|machine learning|prompt)\b/.test(q) && /\b(project|work|built|use|used|does|tools?)\b/.test(q) ? 6 : 0,
    run: (q, ctx) => {
      const ai = ctx.projects.filter(p => p.tags.some(t => /^AI$/i.test(t)));
      return reply("ai", ai.length ? `AI shows up in ${list(ai.map(p => p.name))}. ${ai.map(p => `${p.name}: ${lc1(p.desc)}`).join(" ")}` : "I don't see a project tagged AI right now.", { chips: ai.map(projectChip), actions: [goAct("stack", "Open the Technology Map")] });
    } },

  { id: "live", test: q => /\b(demos?|deployed|hosted|try (it|them|out)|(are|is) live|live (demos?|sites?|links?|projects?|apps?|versions?)|working (apps?|sites?))\b/.test(q) ? 9 : 0,
    run: (q, ctx) => {
      const L = ctx.projects.filter(p => p.live);
      return reply("live", L.length ? `${L.length} projects have a live demo you can try right now: ${list(L.map(p => p.name))}. Look for the green LIVE tag on the cards.` : "I don't see any live demos listed right now.", {
        chips: L.slice(0, 3).map(projectChip), actions: [goAct("projects"), ...L.slice(0, 2).map(p => linkAct(`${p.name} live ↗`, p.live))] });
    } },
  /* ---------- categories (from the data-domains on each card) ---------- */
  { id: "categories", test: q => /\b(categor(y|ies)|kinds? of (projects?|work|apps?)|types? of (projects?|work|apps?)|what areas?|areas? of work)\b/.test(q) ? 9 : 0,
    run: (q, ctx) => {
      const rows = Object.entries(DOMAIN_NAMES).map(([key, name]) => [key, name, ctx.projects.filter(p => p.domains.includes(key))]).filter(r => r[2].length);
      return reply("categories", `The project wall groups work into: ${rows.map(([, n, ps]) => `${n} (${ps.length})`).join(", ")}. A project can sit in more than one. Use the filter tabs, or ask me about any of them.`, { actions: [goAct("projects"), { label: "Filter: " + rows[0][1], filter: rows[0][0] }], chips: ["Which projects are about productivity?", "Any projects for students or learning?", "Any cybersecurity projects?"] });
    } },
  { id: "domain", test: q => domainKey(q) && !/\b(security|secure|cyber\w*|phishing)\b/.test(q) ? 8 : 0,
    run: (q, ctx) => {
      const key = domainKey(q), ps = ctx.projects.filter(p => p.domains.includes(key)), name = DOMAIN_NAMES[key];
      return reply("domain", ps.length ? `${name}: ${ps.map(p => `${p.name} (${lc1(p.desc).replace(/\.$/, "")})`).join("; ")}.` : `I don't see a highlighted project in ${name}.`,
        { chips: ps.slice(0, 3).map(projectChip), actions: [{ label: `Filter the wall: ${name}`, filter: key }, goAct("projects")] });
    } },
  { id: "status", test: q => /\b(in development|in progress|prototypes?|archived|still maintained|maintained|work in progress|wip|status|finished|completed)\b/.test(q) ? 8 : 0,
    run: (q, ctx) => {
      const live = ctx.projects.filter(p => p.live), other = ctx.projects.filter(p => p.status && p.status !== "live");
      return reply("status", `${live.length} projects have a live demo link (${list(live.map(p => p.name))}). ${other.length ? `Others are marked ${list(other.map(p => `${p.name}: ${p.status.replace("-", " ")}`))}.` : "The other projects don't carry a development-status label on this portfolio yet, so I won't guess whether they're prototypes or in progress. Their repositories are the best source."}`, { chips: live.slice(0, 3).map(projectChip), actions: [goAct("projects")] });
    } },
  { id: "details-how", test: (q, ctx) => /\b(how (do|can) i (see|view|open|read|get)|where (can|do) i (see|find)|is there)\b.*\b(details?|more info|limitations?|features?|stack)\b/.test(q) ? 8 : 0,
    run: () => reply("details-how", "Every project card has a \"Details →\" button. It opens a panel with the overview, key features, tech stack, status, known limitations and links to the repo and live demo. Ask me about a project by name and I'll offer to open it for you.", { actions: [goAct("projects")], chips: ["Tell me about PhishLens", "Which projects are live?"] }) },
  { id: "games", test: q => /\b(games?|gamif\w*|playable|gaming)\b/.test(q) ? 8 : 0,
    run: (q, ctx) => {
      const g = ctx.projects.filter(p => p.tags.some(t => /GAME/i.test(t)));
      return reply("games", g.length ? `Yes: ${g.map(p => `${p.name} (${lc1(p.desc)})`).join(" ")}` : "I don't see a game among the highlighted projects.", { chips: g.map(projectChip), actions: [goAct("projects")] });
    } },
  { id: "security", test: q => /\b(security|secure|cyber\w*|phishing|vulnerab\w*|malware|scam)\b/.test(q) && !/phishlens/.test(q.replace(/\s/g, "")) ? 8 : 0,
    run: (q, ctx) => {
      const sp = ctx.projects.filter(p => p.tags.some(t => /security/i.test(t)));
      return reply("security", sp.length ? `Cybersecurity is one of RETL's interests, and it shows up in ${list(sp.map(p => p.name))}. ${sp.map(p => `${p.name}: ${lc1(p.desc)}`).join(" ")}` : "Cybersecurity is on the interests list, though no highlighted project is tagged with it.", { chips: sp.map(projectChip), actions: [goAct("stack", "Open the Technology Map")] });
    } },
  { id: "webapps", test: q => /\b(web ?apps?|websites?|web projects?|front-?end|web development)\b/.test(q) ? 7 : 0,
    run: (q, ctx) => {
      const w = ctx.projects.filter(p => p.category === "web");
      return reply("webapps", `Web apps in the lineup (${w.length}): ${list(w.map(p => p.name))}. Pick one and I'll go deeper.`, { chips: w.slice(0, 4).map(projectChip), actions: [goAct("projects")] });
    } },
  { id: "toplang", test: q => /\b(most used|used the most|main|primary|go-?to|favou?rite|best)\b.*\b(language|tech|framework|tool)s?\b|\bwhich language\b/.test(q) ? 9 : 0,
    run: (q, ctx) => {
      const counts = {}; PROFILE.languages.concat(PROFILE.tools).forEach(t => { const n = techUsage(t, ctx.projects).length; if (n) counts[t] = n; });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
      return reply("toplang", top.length ? `I don't have a "favorite" on record, but counting the project cards: ${top.map(([t, n]) => `${t} (${n})`).join(", ")}.` : "I don't have a ranking for that.", { chips: ["Where does he use Python?", "What languages does he use?"], actions: [goAct("stack", "Open the Technology Map")] });
    } },
  { id: "current", test: q => /\b(currently|right now|working on|learning|exploring|these days|lately|at the moment)\b/.test(q) ? 8 : 0,
    run: () => reply("current", "The hero says RETL is currently exploring AI-assisted workflows, and he's studying Computer Science at USTP. I don't have a day-to-day log, though; for that, follow his GitHub.", { chips: ["Which projects use AI?", "What are his interests?"], actions: [linkAct("GitHub ↗", GITHUB)] }) },
  { id: "journey", test: q => /\b(journey|timeline|milestones?|his story|how did he start|origin story|career path)\b/.test(q) ? 8 : 0,
    run: () => reply("journey", "The Journey timeline walks through: TESDA NC II in Computer Systems Servicing, Computer Science at USTP, the published research, and Google community events (I/O Extended in Sep 2026, DevFest in Nov 2026).", { chips: ["Tell me about DevFest", "What research has he published?"], actions: [goAct("journey")] }) },
  { id: "features", test: q => /\b(what can i do|features?|things to do|interactive|what('?s)? (on|in) (this|the) (site|page|portfolio)|how do i (use|explore))\b/.test(q) ? 8 : 0,
    run: () => reply("features", "Things to poke at:\n• Technology Map: pick a tech, see its projects\n• Project tags, LIVE badges, and ✦ buttons that ask me about a card\n• Heart a project you like\n• Certificate folder with copyable verification codes\n• Ctrl/⌘ K command palette and number-key shortcuts\n• An optional sound toggle in the top bar (off by default)\n• And a secret or two", { chips: ["What are the keyboard shortcuts?", "What is the Technology Map?"], mood: "wink" }) },
  { id: "motto", test: q => /\b(motto|tagline|slogan|catchphrase|headline)\b/.test(q) ? 8 : 0,
    run: () => reply("motto", `The hero headline reads "${PROFILE.tagline}" and the site's line is "Turning ideas into projects."`, { chips: ["Who is RETL?"] }) },
  { id: "surprise", test: q => /\b(surprise me|random|pick (one|something) for me|impress me|something cool|show me something)\b/.test(q) ? 9 : 0,
    run: (q, ctx) => { const p = ctx.projects[Math.floor(Math.random() * ctx.projects.length)]; const r = projectDetail(p, ctx); r.text = `Random pick! ${r.text}`; r.mood = "surprised"; return r; } },

  /* ---------- tech ---------- */
  { id: "tech-specific", test: q => /\b(python|javascript|js|typescript|ts|react|vite|html|css|git|github|vs ?code)\b/.test(q) && !/\bgithub\b.*\b(link|profile|account|page|follow|url)\b|\b(link|profile|account|page|follow|url)\b.*\bgithub\b/.test(q) ? 8 : 0,
    run: (q, ctx) => {
      const map = { python: "Python", javascript: "JavaScript", js: "JavaScript", typescript: "TypeScript", ts: "TypeScript", react: "React", vite: "Vite", html: "HTML", css: "CSS", git: "Git", github: "GitHub", vscode: "VS Code", "vs code": "VS Code" };
      const m = q.match(/\b(python|javascript|js|typescript|ts|react|vite|html|css|github|git|vs ?code)\b/);
      const tech = map[m[1].replace(/\s/g, "") === "vscode" ? "vscode" : m[1]] || map[m[1]];
      const used = techUsage(tech, ctx.projects);
      const note = PORTFOLIO_NOTES[tech.toLowerCase()];
      const text = used.length
        ? `${tech} appears in ${list(used.map(p => p.name))}. ${note || ""}`.trim()
        : `${tech} is on RETL's toolkit list, though none of the project cards are tagged with it.${note ? " " + note : ""} The GitHub profile shows the full repository list.`;
      return reply("tech", text, { chips: used.slice(0, 3).map(projectChip).concat(["What languages does he use?"]).slice(0, 4), actions: [goAct("stack", "Open the Technology Map")] });
    } },
  { id: "tech", test: q => /\b(languages?|programming|tech|technolog(y|ies)|stack|tools?|frameworks?|skills?|use|uses|code in|proficient|expertise)\b/.test(q) ? 6 : 0,
    run: () => reply("tech", `RETL's toolkit: languages: ${list(PROFILE.languages)}; frameworks & tools: ${list(PROFILE.tools)}. Areas of interest: ${list(PROFILE.interests)}.`, {
      chips: ["Where does he use Python?", "What are his interests?", "What is the Technology Map?"], actions: [goAct("stack", "Open the Technology Map")] }) },
  { id: "tech-map", test: q => /\btechnology map\b/.test(q) ? 9 : 0,
    run: () => reply("techmap", "The Technology Map (in the Toolkit section) lets you pick a language, tool or interest and see which projects it shows up in. You can even filter the project grid from there.", { actions: [goAct("stack", "Take me there")] }) },
  { id: "interests", test: q => /\b(interested|interests?)\b/.test(q) ? 8 : /\b(passions?|into|focus|focuses|specializ\w*|specialis\w*|fields?|areas?)\b/.test(q) ? 6 : 0,
    run: () => reply("interests", `RETL's areas of interest: ${list(PROFILE.interests)}. You'll see them in the projects (AI workflows, web apps, a security-minded code reviewer) and in the research.`, {
      chips: ["Tell me about CodeGuard AI", "What research has he published?"], actions: [goAct("about", "See the About tabs")] }) },
  { id: "beyond", test: q => /\b(hobb(y|ies)|leadership|speaking|broadcast|creative|outside (of )?(code|coding|work)|off the clock|free time|personal|photos?|photography|personality|fun)\b/.test(q) ? 6 : 0,
    run: () => reply("beyond", `Beyond the screen RETL lists ${list(PROFILE.beyond.map(([a, b]) => `${a.toLowerCase()} (${b})`))}. The "Off the clock" photo deck in the Journey section has campus walks, formal days and a few frames from outside the editor.`, {
      chips: ["What are his achievements?", "Who is RETL?"], actions: [goAct("journey", "See the photo deck")] }) },

  /* ---------- credentials ---------- */
  { id: "research", test: q => /\b(research|paper|publication|published|publish|thesis|markov|blood pressure|hypertension|researchgate|journal|study)\b/.test(q) ? 8 : 0,
    run: () => reply("research", `RETL published research in ${RESEARCH.year}: "${RESEARCH.title}". ${RESEARCH.summary}`, {
      chips: ["What are his achievements?", "How can I contact him?"], actions: [linkAct("Read the publication ↗", RESEARCH.url), goAct("research", "See the Research section")], mood: "surprised" }) },
  { id: "achievement-specific", test: q => ACHIEVEMENTS.some(a => a.match.test(q)) ? 9 : 0,
    run: q => {
      const a = ACHIEVEMENTS.find(x => x.match.test(q));
      const meta = [a.date, a.code ? `verification code ${a.code}` : ""].filter(Boolean).join(", ");
      return reply("achievement", `${a.title}${meta ? ` (${meta})` : ""}: ${a.text}`, { chips: ["What are his achievements?", "What research has he published?"], actions: [goAct("achievements")] });
    } },
  { id: "achievements", test: q => /\b(achievements?|awards?|certificates?|certifications?|credentials?|recognition|accomplish\w*|verify|accolades?)\b/.test(q) ? 7 : 0,
    run: () => reply("achievements", `Here's what's on record:\n• ${ACHIEVEMENTS[0].title} (${ACHIEVEMENTS[0].date}), a Certificate of Participation\n• ${ACHIEVEMENTS[1].title} (${ACHIEVEMENTS[1].date}), a Certificate of Recognition\n• TESDA National Certificate II in Computer Systems Servicing\n• A published research paper on blood pressure transition modeling (${RESEARCH.year})`, {
      chips: ["Tell me about DevFest", "Tell me about Google I/O Extended", "What research has he published?"], actions: [goAct("achievements", "Open the certificate folder")] }) },

  /* ---------- reaching RETL ---------- */
  { id: "availability", test: q => /\b(open to|available|availability|hiring|hire|opportunit\w*|freelance|intern(ship)?|job|employ\w*|looking for work|recruit\w*)\b/.test(q) ? 8 : 0,
    run: () => reply("availability", `The site's status says RETL is open to opportunities. I don't have details like roles, rates or timelines, so the best move is to message him directly: ${EMAIL}.`, {
      chips: ["How can I contact him?", "What projects has he built?"], actions: [linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Hello%20RETL`), goAct("contact", "Use the contact form")], mood: "happy" }) },
  { id: "collaborate", test: q => /\b(collaborat\w*|work together|team up|partner\w*|join forces|cowork|co-?op|project idea|work with (him|you|retl))\b/.test(q) ? 9 : 0,
    run: () => reply("collaborate", `Collaboration is very welcome. The contact section is literally titled "Have a project in mind?". Pick the Collaboration or Project idea topic in the form, or email ${EMAIL}. It helps to share what you're building and what you'd like help with.`, {
      chips: ["How can I contact him?", "Is he open to opportunities?"], actions: [goAct("contact", "Open the contact form"), linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Collaboration`)] }) },
  { id: "contact", test: q => /\b(contact|email|e-?mail|reach|message|get in touch|linkedin|facebook|instagram|tiktok|socials?|social media|dm|phone|number|call)\b|\bgithub (link|profile|account|page)\b/.test(q) ? 8 : 0,
    run: q => {
      if (/\b(phone|number|call)\b/.test(q)) return reply("contact", `I don't have a phone number on this portfolio. Email and the contact form are the best routes: ${EMAIL}.`, { actions: [linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Hello%20RETL`), goAct("contact", "Contact form")], chips: ["Where can I find his socials?"] });
      return reply("contact", `Easiest: email ${EMAIL} or use the form in the Contact section. He's also on ${list(PROFILE.socials.map(s => s[0]))}.`, {
        actions: [linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Hello%20RETL`), goAct("contact", "Contact form"), ...PROFILE.socials.slice(0, 2).map(([n, u]) => linkAct(`${n} ↗`, u))], chips: ["How can I collaborate with him?"] });
    } },
  { id: "resume", test: q => /\b(resume|cv|curriculum vitae|portfolio pdf|download)\b/.test(q) ? 9 : 0,
    run: () => reply("resume", `I don't see a résumé file on this portfolio, and I'd rather not guess. The quickest way to get one is to ask RETL directly at ${EMAIL} or on LinkedIn.`, {
      actions: [linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Resume%20request`), linkAct("LinkedIn ↗", PROFILE.socials[1][1])], confident: true }) },

  /* ---------- the site itself ---------- */
  { id: "site", test: q => /\b(how (was|is) (this|the) (site|website|portfolio) (built|made|coded)|built with|made with|source code|open source|this (site|website|portfolio)|tech behind|fork)\b/.test(q) ? 7 : 0,
    run: () => reply("site", "This portfolio is hand-written HTML, CSS and vanilla JavaScript with a few React islands (React Bits-style components), bundled with Vite. Fun bits: a robot-eye intro, a command palette, a holographic card, and, hi, me. The source is on GitHub.", {
      actions: [linkAct("View the source ↗", REPO)], chips: ["What are the keyboard shortcuts?", "Any easter eggs?"] }) },
  { id: "shortcuts", test: q => /\b(shortcuts?|keyboard|hotkeys?|command palette|ctrl ?\+? ?k|cmd ?\+? ?k|easter eggs?|secrets?|hidden)\b/.test(q) ? 8 : 0,
    run: () => reply("shortcuts", "Try these:\n• Ctrl/⌘ + K or / opens the command palette\n• 1 to 8 jump between sections\n• M toggles me\n• ? shows all shortcuts\n\nAs for secrets, there's at least one involving a very famous video-game cheat code. 😉", {
      mood: "wink", actions: [{ label: "Show shortcuts", event: "shortcuts" }] }) },
  { id: "sound", test: q => /\b(sound|audio|music|mute|volume|noise|silent|speakers?|loud)\b/.test(q) ? 8 : 0,
    run: () => reply("sound", "Sound is optional. It stays off unless you choose \"Enter with sound\" on the intro or press the sound button in the top bar, and the site remembers your choice. It never autoplays, and visitors who prefer reduced motion start silent.", { mood: "wink" }) }
];

/* ---------------------------------------------------------------- */
/* public API                                                       */
/* ---------------------------------------------------------------- */
export const sectionChips = {
  home: ["Who is RETL?", "What projects has he built?", "How can I contact him?"],
  about: ["Who is RETL?", "What are his interests?", "What is he studying?"],
  projects: ["What projects has he built?", "Which projects use AI?", "Tell me about PromptPilot"],
  stack: ["What languages does he use?", "Where does he use Python?", "What is the Technology Map?"],
  journey: ["Tell me about the TESDA certificate", "What did he do at DevFest?", "What is he studying?"],
  achievements: ["What are his achievements?", "Tell me about DevFest", "Tell me about Google I/O Extended"],
  research: ["What research has he published?", "How can I read the paper?", "What are his interests?"],
  contact: ["How can I contact him?", "How can I collaborate with him?", "Is he open to opportunities?"]
};

const POOL = [
  "Who is RETL?", "What projects has he built?", "Which projects are live?", "Tell me about PhishLens", "Tell me about PaperTrail",
  "What research has he published?", "What are his achievements?", "How can I contact him?", "How can I collaborate with him?",
  "What's his most used language?", "Which projects use AI?", "Any cybersecurity projects?", "Does he make games?", "Surprise me with a project",
  "What is he working on right now?", "What can I do on this site?", "What are the keyboard shortcuts?", "Tell me about DevFest",
  "Is he open to opportunities?", "Where is he based?", "Tell me a joke", "What is the Technology Map?", "How does PhishLens score links?",
  "What is Dayform?", "What kinds of projects are there?", "Which projects are about productivity?", "Any projects for students or learning?", "Is there a project for the Philippines?", "Which projects are in development?", "How do I see a project's details?", "What is Dayform?", "Tell me about CodeGuard AI", "What is SmartFileOrganizerPro?", "Tell me about Calcora", "What is the Journey timeline?"
];
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
/** n suggestions: a couple tied to the section being viewed, the rest random from the pool */
export function promptPool(section, n = 6, exclude = []) {
  const ex = new Set(exclude.map(x => x.toLowerCase()));
  const first = (sectionChips[section] || []).slice(0, 2);
  return [...new Set([...first, ...shuffle(POOL)])].filter(x => !ex.has(x.toLowerCase())).slice(0, n);
}
export function initialChips(section) {
  return promptPool(section, 6);
}

export const FALLBACKS = [
  "Hmm, that one's outside what I know. I only answer from what's on this portfolio, and I'd rather admit that than make something up.",
  "Good question, but I don't have that on file, and I don't invent answers. Here's what I *can* help with:",
  "I'm drawing a blank on that one. I stick to what this portfolio actually says."
];

/**
 * @param {string} input visitor question
 * @param {{section?:string, lastProject?:object, lastTopic?:string, projects?:object[]}} ctx mutable conversation context
 */
export function answer(input, ctx = {}) {
  ctx.projects = ctx.projects?.length ? ctx.projects : readProjects();
  const q = norm(input).trim();
  if (!q) return reply("empty", "Type a question, or tap one of the suggestions below.", { confident: false });

  let best = null, bestScore = 0;
  for (const intent of INTENTS) {
    const s = intent.test(` ${q} `, ctx);
    if (s > bestScore) { best = intent; bestScore = s; }
  }
  if (best && bestScore >= 5) {
    const r = best.run(` ${q} `, ctx);
    ctx.lastTopic = r.topic;
    r.intent = best.id;
    return r;
  }
  ctx.lastTopic = "fallback";
  return {
    topic: "fallback", intent: "fallback", confident: false, mood: "thinking",
    text: `${pick(FALLBACKS, hash(q))}\nProjects, research, achievements, tech, or how to contact RETL, pick one, or email ${EMAIL} for anything else.`,
    chips: initialChips(ctx.section).slice(0, 3).concat(["How can I contact him?"]).slice(0, 4),
    actions: [linkAct("Email RETL ↗", `mailto:${EMAIL}?subject=Question%20from%20the%20portfolio`)]
  };
}

/** compact, factual context block, ready to hand to a future Gemini proxy as grounding */
export function buildGrounding(projects = readProjects()) {
  return [
    `Name: ${PROFILE.name} ("${PROFILE.handle}"). Computer Science student at ${PROFILE.school}, based in ${PROFILE.city}.`,
    `Languages: ${PROFILE.languages.join(", ")}. Tools: ${PROFILE.tools.join(", ")}. Interests: ${PROFILE.interests.join(", ")}.`,
    `Projects:\n${projects.map(p => `- ${p.name} (${p.tags.join(", ")}): ${p.desc} ${p.href}`).join("\n")}`,
    `Research (${RESEARCH.year}): ${RESEARCH.title}. ${RESEARCH.summary} ${RESEARCH.url}`,
    `Achievements:\n${ACHIEVEMENTS.map(a => `- ${a.title}${a.date ? ` (${a.date})` : ""}: ${a.text}`).join("\n")}`,
    `Contact: ${EMAIL}. ${PROFILE.socials.map(([n, u]) => `${n}: ${u}`).join("; ")}. Status: open to opportunities.`
  ].join("\n\n");
}
