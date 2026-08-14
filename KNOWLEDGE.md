# Twin Knowledge Base — interview notes

Raw material for (a) richer level narration in `data.js` and (b) the digital
twin's system prompt in `api/chat.js`. Bullet fragments are fine — stories beat
polish.

Nothing here ships automatically. Content is curated into the site/prompt
deliberately, so it's safe to braindump.

**Disclosure tags** used below:
- `[PUBLIC]` — cleared for the site and the twin
- `[SOFTEN]` — usable, but generalize the wording before it ships
- `[TWIN-ONLY]` — shapes tone/answers, never quoted verbatim
- `[HOLD]` — do not ship anywhere; awaiting Nick's call

---

## JPMorgan Chase — VP, Payments Product Management & AI Strategy (Feb 2023 – present)

**How he got it** `[PUBLIC]`
Referred by an acquaintance. Started in a **product partnerships** role, not the
AI strategy role — moved into AI strategy later. Took it because it combined
continuing to work with big tech partners with getting deeper technical grounding
in product architecture, in an industry he hadn't worked in before.

**Partners** `[SOFTEN]`
Apple, Google, PayPal. *(Apple + Google are already on his public resume and
LinkedIn; PayPal is new — confirm before shipping.)*

**What the week actually looks like** `[PUBLIC]`
- Consults across many internal teams — advice and solutions, not just delivery
- Acts as a connector: introduces people with mutual interest in helping each other
- Serves as a source of institutional knowledge
- Works directly with very senior executives
- Deliberately works on team morale; coaches and teaches his direct team
- Self-directed research: writes competitive readouts on emerging topics for leaders
  (nobody asks him to — he takes it on)

**The agentic reporting workflow** `[SOFTEN]`
The insight: meet executives *where they already are* rather than making them
visit a tool. Built a conversational agent in the chat platform executives already
lived in. From the exec's side it felt like pinging a program manager — the agent
probed, asked clarifying questions, summarized the update, confirmed back along
the way, and filed results into a central repository. Operated inside defined
scope and guardrails.
*(Existence of "agentic workflows + MCP for executive reporting" is already on his
public resume. Ship the design thinking; generalize the platform name; no adoption
or usage figures.)*

**The 30% efficiency gain** `[SOFTEN]`
Improvements grouped into four buckets: efficient processes, better discovery,
platformization, and more aligned work. Tracked via a reduction in **epic cycle
time**. *(Generic agile terminology, but it's the org's internal yardstick —
describe as "cycle time" rather than naming the internal metric convention.)*

**Personality signal — the developer affinity** `[PUBLIC]`
Consistently bonds more with engineers and architects than with fellow
product/strategy people. Developers find his humor genuinely funny; he's reliably
good for a laugh with any dev team he works with. He can't fully explain why.
*(Strong, authentic differentiator: a strategy person that engineers actually
like. Good candidate for the JPMC level narration.)*

**What was broken before** `[PUBLIC]`
The classic failure mode: all the important information lived in the heads of the
busiest people. Updates constantly lagged, and the head of product was repeatedly
left asking what the status of things was. After that happened a few times, Nick
took it on himself — designed the solution *and* drove adoption. Nobody assigned
it to him. *(Attribute the frustration to "a senior leader" rather than a
specific role, to keep an identifiable person out of it.)*

**The messy middle** `[PUBLIC]`
Early rounds needed prompting refinements and guardrail updates — including
scoping *where* the agent was allowed to post updates. The standout bug: the agent
kept **drifting off the required update template**, reformatting the output on its
own. He caught it in the first round of testing and corrected it.
*(High-credibility detail — format drift is a failure mode every practitioner
recognizes. Strong candidate for the twin; shows he actually built and tested this,
not just sponsored it.)*

**Partnerships → AI strategy: he engineered it** `[PUBLIC]`
Not assigned, not luck. He got genuinely interested in AI solutions and went
looking for a team working at the bleeding edge of it, then made the case for
himself. He was given the role on the strength of demonstrated passion for the
topic. *(This is the throughline of his recent career and is completely invisible
on the resume — worth putting in the JPMC narration.)*

**Notes / still needed**
- No dinner-party stories from JPMC — the funny material lives in the Twitter era
- No specific named mentors offered; the developer/architect affinity above is the
  human-warmth material for this role

---

## Twitter (now X) — Platform Manager, Scaled Solutions (2021 – 2023)

**How he got in** `[PUBLIC]`
Started as a **contractor** on the scaled education team, providing structure and
platform management behind **Twitter Flight School** — educating advertisers on how
to use Twitter's ad products. Converted to full-time quickly, which he describes as
a dream come true.

**⭐ The bookmark button** `[PUBLIC]` — *biggest underused item in the whole interview*
He pitched product ideas for Tweets themselves, and one **scaled to all users**:
bringing the **bookmark button to the forefront of the interface** instead of
burying it behind the ellipsis menu. Also contributed to Ads Manager functionality.
*(Not on the resume or LinkedIn. A shipped consumer product change at that scale is
the most concrete credential he has — belongs in the Twitter narration AND on the
resume.)*

**The 1,000% link clicks — the actual story** `[PUBLIC]`
He noticed a new product wasn't getting the attention it deserved. Ran **heat-map
analysis**, used it to justify moving the link to a high-traffic location in the
interface, and clicks climbed accordingly. Pattern: observation → data to back it →
placement change → outcome.

**Favorite manager of his career** `[PUBLIC]`
His manager at Twitter is the best he's had. Two sayings that stuck permanently:
- *"Help is not coming."*
- *"I empower you, I empower you, I empower you."*
*(Excellent character material — quote these in the twin. They also explain the
self-assigned-work pattern that shows up at JPMC.)*

**The culture** `[PUBLIC]`
Energy was infectious; creativity and empowerment under one roof; more free-flowing
than he expected, and the fast pace was exactly what he wanted — he says he still
craves that pace today. Colleagues used the platform religiously and were genuinely
funny on it — real dogfooding, which he found refreshing.

**Why he left** `[PUBLIC]` — *clean answer, ship as-is*
His team was demonstrated profitable via an analysis of ad dollars spent, so the
whole team stayed intact through the layoff period. He left later, of his own
volition, once he'd secured a role he was excited about at JPMC.

**The office itself** `[PUBLIC]`
The food was extraordinary and there was **cold brew on tap** — perks he says he'll
remember forever. He specifically calls out the **kitchen staff** as incredible.
The whole building felt like home and he loved being there.
*(Warmth material. The kitchen-staff mention is the good part — he remembers the
people behind the perks, not just the perks. Nice, human note for the twin when
someone asks what he misses or what a place felt like.)*

**Acquisition-era stories** `[HOLD]` — *deliberately not recorded*
Nick has funny stories from the acquisition period. Decision (2026-08-06): they do
not ship, and were intentionally never written down. Reason is reputational rather
than legal — a public page aimed at recruiters is the wrong venue for stories about
a former employer, regardless of whether they're permissible. Any question about
legal exposure is for Nick's own agreements/counsel, not for me.
**Twin behavior:** if a visitor asks about the acquisition or the layoffs, give the
"why he left" answer above and don't editorialize about the company or anyone at it.

---

## Mediacom — Global Strategy & Ops → Global PM, Technology & Automation (2018 – 2021)

**⚠️ ACCURACY CORRECTION — Python/SQL** `[PUBLIC]`
Nick's resume line *"rolled out multiple products utilizing Python and SQL"* means
**the products** used those languages — **he did not write them**. He is a
product/program leader who is technical enough to work directly with engineers on
requirements and architecture, not a hands-on developer. Fixed in `data.js` and
`api/chat.js` (2026-08-06), and an explicit no-overclaiming rule was added to the
twin's system prompt. *(Recommend rewording the resume line too — as written it
invites a false assumption in technical screens.)*

**The AI/ML product — what it actually was** `[PUBLIC]`
A **computer-vision** product (built on CV APIs) that predicted **performance and
attention metrics** for an advertiser's prospective banner and video ads. It let
advertisers optimize before spending: logo placement, color scheming, timing of
text displays, and how quickly to cut in video. Nick managed development with data
science and full-stack engineering.
*(Far more compelling than "industry-leading AI/ML product" — now in the narration.)*

**⭐ Best failure story in the interview — the mis-scope** `[PUBLIC]`
The Salesforce data architecture project was his **first project as a technical
project manager**, and he **mis-scoped it** — committed to faster timelines than the
team could deliver. What he did: was immediately transparent and forthcoming with
the client rather than hiding the slip, then worked with them to **prioritize the
dashboards they most wanted and shipped those first**. The client took it well
*because* of the honesty and the willingness to re-prioritize around their
definition of important. Lesson he still applies: thorough scoping and real
discovery up front, every time.
*(Ideal interview-answer shape: real failure, owned fast, specific recovery,
durable lesson. Should be a headline answer for "tell me about a failure.")*

**Strategy → Technology: engineered it (again)** `[PUBLIC]`
While still in the Global Strategy role he took on **one technical implementation
project**, and instantly fell in love with working on requirements and with
technical teams. That led to a **diagonal promotion** onto another team. He calls it
career-defining. *(Third confirmed instance of the self-directed-move pattern.)*

**Agency life / new business pitches** `[PUBLIC]`
- Media has high turnover — a revolving door of interesting characters; he still
  keeps in touch with many friends from agency life
- Vendor meetings came with perks: "enough free lunch and merchandise to last a
  lifetime"
- **Favorite memories: new business pitches.** Where the late nights were spent and
  where the agency's most creative people did brainstorming and ideation
- Those pitches gave him his **first real exposure to C-suite executives** — he
  worked alongside them directly
- The camaraderie of late nights in advertising is something he'll never forget

---

## Vizeum — Portfolio Analyst, Anheuser-Busch InBev (2018)

**What the $500M actually meant** `[PUBLIC]` — *reframe; don't call it "managing money"*
Nick pushed back on the money framing: it was less about managing the budget and
more about **allocating the correct amount per brand and tracking every dollar
spent** — and the tracking was arguably the more important half. His contribution:
helping **launch and onboard all of the media buying teams onto the global media
platform**, where every single media buy was logged with its brand, goals, and
expected outcomes.
*(This is his earliest platform-adoption story — the same "build the system AND
drive adoption" move he repeats at JPMC. Connects the whole career arc.)*

---

## Union Square Media Group — Media Analyst (2017 – 2018)

**First real job** `[SOFTEN — confirm naming]`
A scrappy media-buying startup founded by serial entrepreneur **Joshua Keller**.
Keller was extremely involved day to day, which Nick counts as a benefit: constant
interaction with the founder/owner, and a close-up view of the real pain points an
owner feels. *(Positive mention of a real, public person — confirm with Nick before
shipping the name; the story works fine as "the founder" if he'd rather not.)*

**The lesson** `[PUBLIC]`
He came away understanding **what motivates people who have real stakes in a
company's success** — owner mentality, learned by proximity rather than theory.

---

## University of Scranton + early career (–2018)

**PRSSA presidency — he raised the bar and took the heat** `[PUBLIC]`
His predecessors treated PRSSA as a résumé stamp. Nick wanted members to actually
*work and earn* the college credit they were getting — **"much to the dismay of some
of the members."** Entering the **Bateman Case Study Competition** was a no-brainer
under that standard, and a core group was genuinely motivated, spending late nights
ideating and assembling the competition materials. His payoff line: **those are the
same people he sees succeeding in their careers now.**
*(Real leadership story with an edge — he was willing to be unpopular to raise a
standard, and it's vindicated years later. Much better than "chapter president.")*

**Why strategic communication, and when it bent** `[PUBLIC]`
He originally wanted the **spokesperson / crisis-management** side of communications.
He pivoted once he found his passion for technology and
implementation/onboarding/operations. He's still genuinely in awe watching an expert
crisis-comms team work — but is very happy with the path he chose.

**⭐ Biggest personal growth** `[PUBLIC]`
Early in his career he **sharply separated his "work self" from his "home self"** —
which he now considers a real error. It meant coworkers never really got to know him.
With more experience and more comfort in his career, he now **brings his whole self
to work.**
*(The most human thing in the entire interview. Ideal answer for "how have you
grown?" and a great note for the twin's personality — it also explains the developer
rapport at JPMC.)*

---

## Cross-cutting

**Career through-line — in his words** `[PUBLIC]`
> "Since my first tech implementation project, I've made conscious moves to get
> closer and closer to technology and where the real work gets done, and I intend
> to continue that journey."

Supporting evidence (he engineered every move himself):
Vizeum global media platform onboarding → one technical implementation project at
Mediacom → diagonal promotion into Technology & Automation → Twitter contractor to
full-time → JPMC product partnerships into AI strategy.

**What he's looking for next** `[PUBLIC]` — *replaces the old too-narrow line*
- Continue the journey into tech, ideally at a **more tech-focused company**
- Help **guide product vision** while staying **close to both customers and engineers**
- Positions himself as a **fast-learning generalist who works at a fast pace**
- Says yes to: **interesting products** and **customer obsession at the core** of the company

**How he works** `[PUBLIC]`
- **Leads with trust**, both up and down. Lets people do the work however they see
  fit, so long as it meets the quality and timing guidelines everyone agreed to
- **As a report:** ideator, executor, and a partner you can trust to deliver with
  quality and care at pace. Looks for ways to improve existing processes. Always
  keeps his manager in the loop — "communication is key"
- **As a colleague:** helps teammates wherever needed, happy to teach and coach,
  and even more eager to learn from them

**Off the clock** `[PUBLIC]`
Working out, side projects (has a GitHub), cooking and trying new restaurants,
board games, and an aspiring golfer.

## Twin behavior notes

**Tone — updated 2026-08-06** `[PUBLIC]`
⚠️ **No video-game humor.** Nick's direction: answers should be what a hiring
manager or recruiter would find valuable. Warm, direct, professional, substantive.
The *site* keeps its game conceit; the *twin* does not do bits. (Previously the
prompt invited "light video-game flavor" — removed.)

**Topics to decline or redirect**
- Non-public detail about any employer's internal systems, metrics, roadmap, or people
- The Twitter acquisition period beyond the neutral "why he left" answer
- Never overclaim hands-on engineering: he's a technical product/program leader, not
  a working developer
