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
        "Side quests completed: web editor and PR consultant for the university's research office, marketing internships at Hyrell and IDGB, a summer selling lumber for Black Locust — and president of the PRSSA chapter, the first to take it to the Bateman Case Study Competition.",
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
        "New city, new map. I started as a Media Analyst at Union Square Media Group — running and optimizing campaigns, A/B testing, digging for the data insights buyers actually used.",
        "Then a jump to Vizeum as Portfolio Analyst on Anheuser-Busch InBev, helping manage a $500 million annual media budget, building investment tools used by every activation team, and taking on director-level data modeling projects.",
      ],
      facts: ["$500M media budget", "A/B testing", "Investment tools adopted agency-wide"],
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
        "A bigger dungeon: a global media agency. In Global Strategy, Planning & Operations I was account lead for client spend reporting and forecasting, supervising regional leads and partnering with the strategy director on initiatives for the client's CMO.",
        "Then I leveled up into Global Project Manager, Technology & Automation: a large-scale Salesforce data architecture and data warehousing initiative for a major global client, managing development of an industry-leading AI/ML product, and shipping internal and external products built with Python and SQL.",
        "Boss defeated: a global portfolio rationalization — structured build-vs-maintain-vs-retire decisions across the agency's proprietary tools. Picked up my Certified Scrum Master along the way.",
      ],
      facts: ["Salesforce data architecture", "AI/ML product", "Python + SQL", "CSM 2020"],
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
        "The blue-bird city level. I owned operational support for a huge, distributed advertiser population on the ads platform, working directly with Sales and Product Marketing.",
        "High score: a 1,000%+ improvement in meaningful link clicks through data-informed UI changes. Cut development time 40% by designing and rolling out new agile processes across distributed teams.",
        "I replaced manual publisher strike-removal with an auditable, API-driven workflow, launched content personalization from original cohort analysis, and piloted the platform's first accessibility initiative.",
      ],
      facts: ["+1,000% link clicks", "-40% dev time", "First a11y initiative", "API-driven workflows"],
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
        "The castle level. I shape AI strategy for digital assistants reaching nearly 100 million customers (4M monthly active users), keeping a large cross-functional org aligned.",
        "I automated executive reporting with agentic workflows and MCP integrations, defined operating models for agentic development teams from a blank page, and drove 30% efficiency gains across the digital product organization.",
        "I'm the primary point of contact for external partners including Apple and Google, a trusted advisor to lines of business on AI adoption, and I built onboarding that accelerated new-hire first contributions by 75%. Achievement unlocked: Chase Spotlight Award for Excellence through Curiosity.",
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
        "You reached the flagpole — but the run isn't over. Click on me (the character!) any time to talk to my digital twin: ask about any role, a specific project, or where I'm headed next.",
      ],
      facts: [],
    },
  ],
};
