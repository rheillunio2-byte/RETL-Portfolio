/* Mini RETL · verified facts (pure data, no DOM).
   Shared by the in-browser knowledge base (knowledge.js) and the optional
   server-side Gemini function (api/mini-retl.js), so both say the same things.
   Copy only facts that are published on the portfolio. */
export const EMAIL = "rheillunio2@gmail.com";
export const GITHUB = "https://github.com/rheillunio2-byte";
export const REPO = "https://github.com/rheillunio2-byte/RETL-Portfolio";

export const PROFILE = {
  name: "Rheil Evans T. Lunio",
  handle: "RETL",
  school: "University of Science and Technology of Southern Philippines (USTP)",
  city: "Cagayan de Oro, Philippines",
  tagline: "Building ideas into real things.",
  languages: ["Python", "JavaScript", "TypeScript", "HTML", "CSS"],
  tools: ["React", "Vite", "Git", "GitHub", "VS Code"],
  interests: ["AI-assisted development", "Web applications", "Cybersecurity", "Data analysis", "Research"],
  beyond: [
    ["Leadership", "guiding teams and initiatives"],
    ["Public speaking", "explaining ideas with clarity"],
    ["Broadcasting", "comfortable on air and on stage"],
    ["Creative work", "design, media, and storytelling"]
  ],
  socials: [
    ["GitHub", GITHUB],
    ["LinkedIn", "https://www.linkedin.com/in/rheil-evans-lunio-039560423/"],
    ["Facebook", "https://www.facebook.com/rheil.evans"],
    ["Instagram", "https://www.instagram.com/i_onre/"],
    ["TikTok", "https://www.tiktok.com/@i_onremf"]
  ]
};

export const RESEARCH = {
  title: "Modeling Blood Pressure Transitions Using an Integrated Multistate Markov Chain–Logistic Model with a Web-Based Application",
  year: "2026",
  url: "https://www.researchgate.net/publication/406513523_Modeling_Blood_Pressure_Transitions_Using_an_Integrated_Multistate_Markov_Chain-Logistic_Model_with_a_Web-Based_Application_Basis_for_Hypertension_Prevention_Programs",
  summary: "It combines multistate Markov chain and logistic modeling to study how blood pressure states change over time, supported by a web-based application. The work explores how statistical modeling can inform hypertension prevention programs."
};

export const ACHIEVEMENTS = [
  { id: "devfest", match: /dev\s?fest/, title: "DevFest 2026 · Cagayan de Oro", date: "Nov 21, 2026", code: "RNCC-ZVA3",
    text: "a Certificate of Participation from Google Developer Group Cagayan de Oro for taking part in the full-day DevFest, focused on learning and building with Google technologies in the Agentic Era." },
  { id: "io", match: /google\s?i\/?o|i\/o|io extended/, title: "Google I/O Extended 2026 · Cagayan de Oro", date: "Sep 5, 2026", code: "84M4-2U68",
    text: "a Certificate of Recognition for active participation at COM-AVR, USTP CDO, presented by Google Developer Group Cagayan de Oro." },
  { id: "tesda", match: /tesda|nc\s?ii|national cert|computer systems servicing/, title: "TESDA National Certificate II · Computer Systems Servicing", date: "", code: "",
    text: "a technical foundation in computer hardware, systems and troubleshooting." }
];

