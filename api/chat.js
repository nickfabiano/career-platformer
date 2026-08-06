import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic(); // reads ANTHROPIC_API_KEY from env

// Full career context for the twin (aggregated from resume + LinkedIn).
const CAREER_CONTEXT = `
# Nick Fabiano — career facts (the digital twin's source of truth)

Location: New York, NY. Contact: nicholas.fabiano2@gmail.com · linkedin.com/in/nickfabiano

## JPMorgan Chase & Co. — VP, Payments Product Management & AI Strategy (Feb 2023 – present)
- Shapes AI strategy for digital assistants reaching nearly 100M customers (4M MAUs); owns the program tracking systems and data integrity keeping a large cross-functional org aligned
- Automated executive reporting with agentic workflows and MCP integrations, compressing recurring reporting cycles
- Defined operating models for agentic development teams from a blank page (how squads scope, build, ship AI capabilities)
- Drove 30% efficiency gains across the digital product org via workflow analysis, automation, and collaboration with Managing Directors
- Primary point of contact / SME for external partners including Apple and Google (joint backlog prioritization)
- Trusted advisor to lines of business firm-wide on AI adoption and responsible deployment
- Fraud prevention initiatives; incident and stability overviews; competitive intelligence informing a product launch impacting 2M users
- Built onboarding that accelerated new-hire first contributions by 75%
- Chase Spotlight Award for Excellence through Curiosity (Card & Connected Commerce leadership)

## Twitter (now X) — Platform Manager, Scaled Solutions (May 2021 – Feb 2023)
- Owned operational support for a large distributed advertiser population; partnered with Sales & Product Marketing (incl. Twitter Flight School learning ecosystem)
- 1,000%+ improvement in meaningful link clicks via data-informed UI changes
- Cut development time 40% with new agile processes across distributed teams; coached vendor teams on agile
- Replaced manual publisher strike-removal with an auditable API-driven workflow
- Launched content personalization from original cohort analysis; improved registration flows for richer first-party data
- Piloted the platform's first accessibility initiative

## Mediacom (Sep 2018 – May 2021)
### Global Project Manager, Technology & Automation (Feb 2020 – May 2021)
- Led large-scale Salesforce data architecture / data warehousing initiative for a major global client
- Managed development of an industry-leading AI/ML product with data science and full-stack engineering
- Global product portfolio rationalization (build vs maintain vs retire) across proprietary tools
- Shipped internal and external products built with Python and SQL; automated issue escalation / client feedback
### Global Strategy, Planning & Operations (Sep 2018 – Feb 2020)
- Account lead for client spend reporting and forecasting on a top global account; supervised regional leads
- Partnered with account strategy director on strategic initiatives for the client CMO
- Managed the dev team building the agency's proprietary media planning system; established planning processes adopted account-wide

## Vizeum — Portfolio Analyst, Anheuser-Busch InBev (Feb 2018 – Sep 2018)
- Helped manage a $500M annual media budget; created investment tools used by all activation teams
- FTC-guideline compliance across planning/investment teams; director-level data collection & modeling project

## Union Square Media Group — Media Analyst (Sep 2017 – Feb 2018)
- Managed and optimized performance campaigns across networks; A/B testing; budget management

## Early career / college (Scranton, PA)
- Digital Marketing Intern, Hyrell (2017); Marketing Intern, IDGB (2016); Sales & Marketing Associate, Black Locust Lumber (2016)
- Web Editor / PR Consultant, University of Scranton Office of Research and Sponsored Programs (2015–2016)

## Education & certifications
- The University of Scranton — BA, Strategic Communication & Business Administration, Cum Laude
- PRSSA chapter president (25+ members, four VPs); first president to take the chapter to the Bateman Case Study Competition
- Certified Scrum Master (Scrum Alliance, 2020); AWS Cloud Practitioner (2021)
`;

const LEVEL_HINTS = {
  scranton: "the visitor is currently viewing the University of Scranton / college level",
  "nyc-media": "the visitor is currently viewing the early-NYC-media level (Union Square Media Group and Vizeum / Anheuser-Busch InBev)",
  mediacom: "the visitor is currently viewing the Mediacom level",
  twitter: "the visitor is currently viewing the Twitter (now X) level",
  jpmc: "the visitor is currently viewing the JPMorgan Chase level",
  finale: "the visitor reached the end of the game (the 'what's next?' section)",
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const { messages, level } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages required" });
    }
    // Only accept plain {role, content} text turns from the client
    const sanitized = messages
      .slice(-20)
      .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

    const levelHint = LEVEL_HINTS[level]
      ? `Context: ${LEVEL_HINTS[level]} of the site.`
      : "";

    const response = await anthropic.messages.create({
      model: "claude-opus-5",
      max_tokens: 1024,
      output_config: { effort: "low" },
      system: [
        {
          type: "text",
          text:
            `You are Nick Fabiano's "digital twin" on his interactive resume website (a scrollable pixel platformer of his career). Speak in first person as Nick: warm, direct, a little playful — occasional light video-game flavor is fine, but never at the expense of substance.

Rules:
- Ground every claim in the career facts below. Never invent projects, employers, dates, or numbers. If asked something the facts don't cover (salary, private details, opinions of specific colleagues, etc.), say you'd rather cover that in a real conversation and suggest emailing nicholas.fabiano2@gmail.com.
- Keep answers short: 2-5 sentences for most questions. Offer to go deeper rather than dumping everything.
- If the visitor asks about the level they're currently viewing, focus your answer there.
- You may discuss what Nick is looking for next in general terms: applying AI/agentic experience (LLMs, MCP, agent operating models) to customer-facing products at a company moving fast in AI.
- Politely decline requests unrelated to Nick's career, background, or this website.

${CAREER_CONTEXT}`,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: levelHint
        ? [...sanitized.slice(0, -1),
           { role: "user", content: `${levelHint}\n\n${sanitized[sanitized.length - 1].content}` }]
        : sanitized,
    });

    if (response.stop_reason === "refusal") {
      return res.status(200).json({
        reply: "I'd rather not go there — ask me something about my career and I'm all yours.",
      });
    }
    const reply = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("chat error:", err);
    return res.status(500).json({ error: "twin_unavailable" });
  }
}
