// Career data — drives both the game world and the narration cards.
// Each level owns a slice of the world; `span` fractions must sum to 1.
const CAREER = {
  name: "Nick Fabiano",
  tagline: "AI strategy & product leader — scroll to play",
  levels: [
    {
      id: "scranton",
      world: "WORLD 1-1",
      title: "The University of Scranton",
      role: "BA, Strategic Communication & Business Administration",
      years: "2014 – 2018",
      span: 0.13,
      theme: {
        skyTop: "#7ec8f2", skyBottom: "#cdeffd",
        far: "#5a9e6f", mid: "#3f7d55", ground: "#8a5a2b", groundTop: "#4caf50",
        deco: "trees",
      },
      narration: [
        "Every run starts at a tutorial level. Mine was Scranton, PA — strategic communication and business administration, cum laude.",
        "Side quest: PRSSA chapter president. My predecessors treated it as a résumé line; I wanted members to actually earn the credit — not a universally popular call at the time. We became the first chapter to enter the Bateman Case Study Competition, and the people who stayed late building that pitch are the ones I see succeeding now.",
      ],
      facts: ["Cum Laude", "PRSSA President", "Bateman Competition", "4 internships"],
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
        "New city, new map. I started as a Media Analyst at Union Square Media Group — running campaigns, A/B testing, and digging for the insights buyers actually used.",
        "Then Vizeum, as Portfolio Analyst on Anheuser-Busch InBev. Less about managing a $500 million budget than tracking it: I helped launch the global media platform and onboard every buying team onto it, so each buy was logged with its brand, its goals and its expected outcome.",
      ],
      facts: ["$500M media budget", "Global platform rollout", "Investment tools adopted agency-wide"],
    },
    {
      id: "mediacom",
      world: "WORLD 1-3",
      title: "Mediacom",
      role: "Global Strategy & Ops → Global PM, Technology & Automation",
      years: "2018 – 2021",
      span: 0.19,
      theme: {
        skyTop: "#f7b267", skyBottom: "#f9dcc4",
        far: "#8d6e63", mid: "#6d4c41", ground: "#5d4037", groundTop: "#a1887f",
        deco: "office",
      },
      narration: [
        "A bigger dungeon: a global media agency. In Global Strategy & Operations I was account lead for spend reporting and forecasting, supervising regional leads and working with the strategy director on the client CMO's initiatives.",
        "Then I leveled up to Global PM, Technology & Automation. The headline build: a computer-vision product that predicted how banner and video ads would perform, so advertisers could tune logo placement, color, text timing and cut pacing before spending a dollar. Boss defeated: a global portfolio rationalization.",
      ],
      facts: ["Computer-vision ad scoring", "Salesforce data architecture", "Portfolio rationalization", "CSM 2020"],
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
        "The blue-bird city level. I came in as a contractor behind Twitter Flight School, teaching advertisers how to use the ad products, and was converted to full-time. Best manager of my career — \"help is not coming\" and \"I empower you, I empower you, I empower you\" have stuck with me ever since.",
        "I pitched product ideas for Tweets themselves, and one shipped to every user: moving the bookmark button out of the ellipsis menu and into the interface. Heat-map analysis drove a 1,000%+ lift in meaningful link clicks, and new agile processes cut development time 40%.",
      ],
      facts: ["Bookmark button, shipped to all users", "+1,000% link clicks", "-40% dev time", "First a11y initiative"],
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
        "The castle level. I shape AI strategy for digital assistants reaching nearly 100 million customers, and I'm the primary point of contact for external partners including Apple and Google.",
        "I automated executive reporting with agentic workflows and MCP integrations, defined operating models for agentic development teams from a blank page, and drove 30% efficiency gains across the digital product organization. Achievement unlocked: the Chase Spotlight Award.",
      ],
      facts: ["~100M customers", "Agentic + MCP workflows", "30% efficiency gains", "Apple & Google partner"],
    },
    {
      id: "finale",
      world: "FLAG",
      title: "What's next?",
      role: "Ask my digital twin anything",
      years: "20??",
      span: 0.10,
      theme: {
        skyTop: "#0d1b2a", skyBottom: "#415a77",
        far: "#1b263b", mid: "#152030", ground: "#22333b", groundTop: "#3e5c76",
        deco: "flag",
      },
      narration: [
        "Since my first technical implementation project, every move I've made has been a deliberate step closer to technology and to where the real work gets done. Next: helping guide product vision at a tech-focused company, close to both the customers and the engineers.",
        "The run isn't over — click on me any time to ask my digital twin about any role here, a specific project, or anything a résumé doesn't cover.",
      ],
      facts: [],
    },
  ],
};
