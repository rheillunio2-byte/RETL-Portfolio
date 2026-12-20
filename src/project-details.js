/* =====================================================================
   RETL · project detail facts
   Everything here is taken from what the portfolio (and the projects' own
   live pages) already say. Nothing is invented: when a fact isn't known,
   the field is simply absent and the detail dialog leaves that block out
   (or says it isn't documented here).
   Keyed by the squashed project name (see squash() in projects.js).
   Fields: features[], flow[] (workflow illustration), problem, solution,
           limits[], stack[] (extra technologies named in the card), note
   ===================================================================== */
export const DETAILS = {
  promptpilot: {
    features: ["Create prompts", "Organize prompts", "Test prompts", "Compare prompts across AI models", "Optimize prompts"],
    flow: ["Write a prompt", "Test it", "Compare across models", "Optimize"]
  },
  smartfileorganizerpro: {
    features: ["Scans a chosen directory", "Moves files into categorized folders", "Sorts by file type"],
    flow: ["Choose a folder", "Scan file types", "Move into category folders"]
  },
  commitquest: {
    features: ["Coding quests", "XP", "Activity streaks", "Achievements", "GitHub connection"]
  },
  dayform: {
    features: ["Class schedules", "Workouts", "Meals", "Daily routines", "Reusable plans and templates", "Planners for academic, workout, meals, habits & routines, and tasks & events"],
    limits: ["Data stays in your browser (local storage), so it isn't synced between devices."]
  },
  codeguardai: {
    features: ["Flags security issues", "Flags code quality issues", "Combines Bandit, Ruff and Google Gemini"],
    flow: ["Python source", "Bandit + Ruff checks", "Google Gemini review", "Issue report"],
    stack: ["Bandit", "Ruff", "Google Gemini"]
  },
  saferouteph: {
    features: ["Maps", "Emergency contacts", "Evacuation planning", "Go-bag checklists"]
  },
  logiclab: {
    features: ["Build circuits", "Test gates", "Generate truth tables"],
    note: "Its live site bills it as a Digital Logic Studio."
  },
  apihub: {
    features: ["Discover free and freemium APIs", "Test them in an interactive playground", "Integrate them"],
    note: "Its live tagline: Discover. Test. Integrate."
  },
  calcora: {
    features: ["Calculator", "Smart math solver", "Step-by-step solutions"]
  },
  bughuntersimulator: {
    features: ["Debugging missions", "XP", "Achievements"]
  },
  phishlens: {
    problem: "Judging whether a link is suspicious usually means opening it, which is the risky part.",
    solution: "It inspects the URL text only, locally, and explains every signal behind its score.",
    features: ["Runs entirely in the browser", "Never opens the link or queries DNS/WHOIS", "Checks structural signals such as raw IPs, punycode, shorteners and look-alike wording", "Explains every signal behind the 0 to 100 risk score"],
    flow: ["Paste a URL", "Parse it", "Check structural signals", "Weighted rules", "0–100 risk score + explanations"],
    limits: ["A low score is not a guarantee of safety."]
  },
  papertrail: {
    features: ["Collect papers", "Map citations", "Explore questions worth asking"],
    note: "Its source repository isn't linked from this portfolio; the card links to the live site."
  }
};
