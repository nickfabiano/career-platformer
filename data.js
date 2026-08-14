// Career data — drives both the game world and the narration cards.
// Each level owns a slice of the world; `span` fractions must sum to 1.
// Copy is Nick's own; keep PARA1+PARA2 under ~560 chars so mobile cards don't clip.
const CAREER = {
  name: "Nick Fabiano",
  tagline: "AI strategy & product leader — scroll to play",
  levels: [
    {
      id: "scranton",
      world: "WORLD 1-1",
      title: "The University of Scranton",
      role: "BA, Strategic Communication & Business Administration",
      years: "2013 – 2017",
      span: 0.13,
      theme: {
        skyTop: "#7ec8f2", skyBottom: "#cdeffd",
        far: "#5a9e6f", mid: "#3f7d55", ground: "#8a5a2b", groundTop: "#4caf50",
        deco: "trees",
      },
      narration: [
        "I attended the University of Scranton — yes, that Scranton. I graduated with a degree in strategic communication with a minor in business administration, graduating cum laude. But don't be fooled by my non-technical degree! I've since gotten much more practical experience in software development and implementation.",
        "I LOVE to stay busy. While obtaining my degree, I completed four internships and served as the PRSSA (Public Relations Student Society of America) chapter president.",
      ],
      facts: ["Cum Laude", "PRSSA President", "4 internships"],
    },
    {
      id: "nyc-media",
      world: "WORLD 1-2",
      title: "Breaking into NYC",
      role: "Union Square Media → Vizeum (Anheuser-Busch InBev)",
      years: "2017 – 2018",
      span: 0.13,
      theme: {
        skyTop: "#ffb74d", skyBottom: "#ffe0b2",
        far: "#7e6a5a", mid: "#5f5048", ground: "#4e423a", groundTop: "#90796a",
        deco: "smallcity",
      },
      narration: [
        "Shortly after graduation, I started working in Manhattan. I started as a Media Analyst at Union Square Media Group where I ran campaigns, conducted A/B testing, and dug for the insights that media buyers actually used.",
        "Then I moved to Vizeum, serving as a Portfolio Analyst on the Anheuser-Busch InBev account. I helped to manage and track a $500 million media budget on behalf of one of the biggest brands in the world. I helped launch the global media platform and onboard every buying team onto it. Each media buy was logged with its brand, its goals and its expected outcome.",
      ],
      facts: ["$500M media budget", "Global platform rollout", "Investment tools adopted agency-wide"],
    },
    {
      id: "mediacom",
      world: "WORLD 1-3",
      title: "Mediacom (Now EssenceMediacom)",
      role: "Global Strategy & Ops → Global PM, Technology & Automation",
      years: "2018 – 2021",
      span: 0.19,
      theme: {
        skyTop: "#f7b267", skyBottom: "#f9dcc4",
        far: "#8d6e63", mid: "#6d4c41", ground: "#5d4037", groundTop: "#a1887f",
        deco: "office",
      },
      narration: [
        "A bigger opportunity to grow my skill set emerged: a global media agency. In Global Strategy & Operations I was account lead for spend reporting and forecasting for the Hilton Hotels account. I supervised regional leads and worked with the strategy director on the Hilton CMO's special projects.",
        "I was then promoted diagonally into a Global Project Manager for Technology & Automation. My headline build was a computer-vision product that predicted how banner and video ads would perform. It helped advertisers tune logo placement, color, text timing and cut pacing before spending a dollar.",
      ],
      facts: ["Computer-vision ad scoring", "Salesforce data architecture", "Scoping & discovery"],
    },
    {
      id: "twitter",
      world: "WORLD 2-1",
      title: "Twitter (now X)",
      role: "Platform Manager, Scaled Solutions",
      years: "2021 – 2023",
      span: 0.22,
      theme: {
        skyTop: "#1d9bf0", skyBottom: "#a8d8f8",
        far: "#3b5b77", mid: "#28455e", ground: "#37474f", groundTop: "#607d8b",
        deco: "city",
      },
      narration: [
        "A dream come true — I was finally at a tech-first company. I came in as a contractor supporting Twitter Flight School, providing the infrastructure to teach advertisers how to use Twitter's ad products. I was shortly converted to a full-time employee. I conducted a heat-map analysis and made UX improvements that drove a 1,000%+ lift in meaningful link clicks, and established new agile processes that cut development time 40%.",
        "I grew into a platform manager position and contributed to some scaled launches. I pitched product ideas for Tweets themselves, and one shipped to every user — moving the bookmark button out of the ellipsis menu and into the interface.",
      ],
      facts: ["Bookmark button shipped to all users", "-40% dev time", "Automated strike removal process via APIs"],
    },
    {
      id: "jpmc",
      world: "WORLD 3-1",
      title: "JPMorgan Chase & Co.",
      role: "VP, Payments Product Management & AI Strategy",
      years: "2023 – present",
      span: 0.23,
      theme: {
        skyTop: "#3f51b5", skyBottom: "#9fa8da",
        far: "#4a4a6a", mid: "#33334d", ground: "#2b2b3d", groundTop: "#5c6bc0",
        deco: "wallstreet",
      },
      narration: [
        "This is where I'm at now! I currently shape AI strategy for digital assistants that reach nearly 100 million customers. In my previous role, I was the primary point of contact for external partners including Apple and Google on all things concerning digital wallets.",
        "I LOVE to build and implement new solutions. I recently automated executive reporting with agentic workflows and MCP integrations, defined operating models for agentic development teams from a blank page, and drove 30% efficiency gains across the digital product organization.",
      ],
      facts: ["~100M customers", "Agentic + MCP workflows", "30% efficiency gains", "Apple & Google partner"],
    },
    {
      id: "finale",
      world: "FLAG",
      title: "What's next?",
      role: "Ask my digital twin anything — he'll try to answer on my behalf!",
      years: "",
      span: 0.10,
      theme: {
        skyTop: "#0d1b2a", skyBottom: "#415a77",
        far: "#1b263b", mid: "#152030", ground: "#22333b", groundTop: "#3e5c76",
        deco: "flag",
      },
      narration: [
        "Since my first technical implementation project, every move I've made has been a deliberate step closer to technology and to where the real work gets done. Next, I hope to help guide product vision at a tech-focused company, close to both the customers and the engineers.",
        "Let's get to know each other — click on me any time to ask my digital twin about any role here, a specific project, or anything a resume doesn't cover. If you prefer the real thing, you can reach out to me via email and I'll respond as soon as I can!",
      ],
      facts: [],
    },
  ],
};
