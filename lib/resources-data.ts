export interface ResourceItem {
  id: string
  title: string
  description: string
  type: "guide" | "video" | "template" | "podcast"
  category: "behavioral" | "technical" | "vocal" | "career"
  duration: string
  rating: number
  reviewsCount: number
  featured: boolean
  tags?: string[]
  author: string
  youtubeId?: string
  podcastDuration?: string
  downloadFileName?: string
  downloadContent?: string
  content: string
}

export const REAL_RESOURCES: ResourceItem[] = [
  {
    id: "star-method-mastery",
    title: "Mastering the STAR Method for Behavioral Interviews",
    description: "Learn how to structure high-impact answers using the Situation, Task, Action, Result framework with real word-for-word examples.",
    type: "guide",
    category: "behavioral",
    duration: "12 min read",
    rating: 4.9,
    reviewsCount: 342,
    featured: true,
    author: "SpeakForge Interview Coaching Team",
    downloadFileName: "STAR_Method_Cheat_Sheet.md",
    downloadContent: `# The STAR Method Blueprint

## Framework Overview
- **Situation (15-20% of time)**: Set the context, problem, timeline, and stakes.
- **Task (10-15% of time)**: Define your exact personal role and core objective.
- **Action (50-60% of time)**: Detail the concrete steps YOU took, why you took them, and how you handled obstacles.
- **Result (15-20% of time)**: Highlight quantified impact, metrics, and key lessons learned.

---

## Example 1: Critical System Incident (Tech / Engineering)
- **Situation**: "During Black Friday 2024, our primary payment processing service experienced an unexpected connection pool exhaustion, causing transaction failures for 8% of incoming orders."
- **Task**: "As the on-call senior engineer, I was responsible for diagnosing the root cause within 15 minutes and restoring service availability without losing transaction integrity."
- **Action**: "I immediately spun up read-replica routing to shed read load from the write primary. Concurrently, I identified a leaked database handle in a newly deployed refund endpoint, reverted the pull request via blue-green deployment, and implemented connection timeout circuit breakers."
- **Result**: "We restored 99.99% availability within 11 minutes with zero duplicate charges. I then authored the post-mortem and added automated connection pool synthetic monitors, which prevented two similar outages in subsequent quarters."
`,
    content: `
### What is the STAR Framework?

The STAR method is the universal standard used by top employers (including Google, Amazon, and Microsoft) to evaluate behavioral interview responses. It prevents rambling and ensures you answer with crisp, evidence-backed proof.

---

### The 4 Pillars of STAR

#### 1. Situation (15-20% of speaking time)
Set the scene and provide necessary background context.
- **Goal**: Make the interviewer understand why this mattered.
- **Focus**: Company scale, timeline, resource constraints, or initial roadblock.
- **Pitfall**: Avoid spending 3 minutes on corporate history. Keep it to 2-3 sentences.

#### 2. Task (10-15% of speaking time)
Clarify what **your** specific mission or dilemma was.
- **Goal**: Differentiate team responsibility from your personal accountability.
- **Key phrasing**: *"My specific mandate was to..."* or *"I was tasked with leading the mitigation effort..."*

#### 3. Action (50-60% of speaking time) — **The Most Critical Section!**
Explain exactly what **you** did, how you made decisions, and how you engaged stakeholders.
- Always use **"I"** instead of **"We"** when describing decision points.
- Explain your rationale: *"I chose X over Y because latency was prioritized over throughput."*
- Detail how you navigated resistance, ambiguity, or technical friction.

#### 4. Result & Reflection (15-20% of speaking time)
Share tangible, quantified outcomes and what you learned.
- Quantify whenever possible: percentages, dollar values, hours saved, error rate drops.
- **The "R+" Advantage**: Close by sharing the reflection: *"What this taught me was how critical early contract testing is before cross-team releases."*

---

### Word-for-Word Real World Examples

#### Scenario: Resolving Conflict with a Cross-Functional Stakeholder
> **Situation**: "Last year, our Product Manager insisted on releasing a new checkout feature 3 weeks ahead of schedule to hit a marketing campaign, while our engineering team found critical edge-case edge latency issues."
> 
> **Task**: "As tech lead, I had to align both teams without sacrificing software reliability or ruining the scheduled marketing launch."
> 
> **Action**: "I scheduled a 30-minute sync where I mapped out the trade-offs on a live matrix. Rather than saying 'no', I proposed a phased rollout: launch the promotional flow on a static landing page for 90% of users while gating the new checkout backend behind an internal feature flag for 10% canary traffic. I personally monitored error logs during the pilot."
> 
> **Result**: "The marketing campaign launched on time, generating $140,000 in early signups, while we safely debugged the backend latency before 100% rollout. The PM publicly commended our collaborative approach."
`,
  },
  {
    id: "body-language-presence",
    title: "Executive Presence & Body Language on Video Interviews",
    description: "Master remote interview eye contact, framing, gesture pacing, and confident vocal posture during high-stakes video calls.",
    type: "video",
    category: "vocal",
    duration: "18 min video",
    rating: 4.8,
    reviewsCount: 289,
    featured: true,
    author: "Amy Cuddy & Executive Presence Specialists",
    youtubeId: "Ks-_Mh1QhMc",
    content: `
### Why Video Presence Matters
In remote interviews, non-verbal cues account for over 50% of the interviewer's subconscious impression of your confidence, competence, and trustworthiness.

---

### The 5 Rules of High-Impact Video Calls

#### 1. The "Camera Eye Contact" Illusion
- **The Mistake**: Looking at the interviewer's face on the lower portion of your monitor makes you appear looking down or disinterested.
- **The Fix**: Place the meeting window directly beneath your webcam lens, or position a physical indicator (e.g. small sticker with an arrow) next to the camera lens. Look directly into the lens when concluding your major thoughts.

#### 2. The 60/40 Framing Rule
- Your chest, shoulders, and both hands should be visible in the camera frame.
- Keep 2-3 inches of headspace above your crown.
- Avoid extreme close-ups or sitting too far back.

#### 3. Purposeful Hand Gestures
- Use open-palm gestures within the bottom third of the frame to illustrate sequence (e.g. "first", "second", "on one hand / on the other hand").
- Resting your hands lightly on your desk between points prevents fidgeting and signals calm authority.

#### 4. Posture and Voice Resonance
- Sit on the front half of your chair with your spine upright.
- Leaning slightly forward (5-10 degrees) signals genuine engagement and curiosity.
- Slouching constricts your diaphragm, which involuntarily raises vocal pitch and increases filler word rates.
`,
  },
  {
    id: "ats-resume-templates",
    title: "ATS-Optimized Tech & Business Resume Templates",
    description: "Battle-tested, clean markdown & plain text templates formatted to pass Applicant Tracking Systems with a 98%+ parsing score.",
    type: "template",
    category: "career",
    duration: "5 templates",
    rating: 4.8,
    reviewsCount: 412,
    featured: true,
    author: "SpeakForge Career Advisory",
    downloadFileName: "SpeakForge_ATS_Resume_Template.md",
    downloadContent: `# FIRSTNAME LASTNAME
City, State | (555) 012-3456 | email@example.com | linkedin.com/in/username | github.com/username

---

## PROFESSIONAL SUMMARY
Results-driven Software Engineer with 5+ years of experience designing high-throughput distributed systems and real-time audio/video pipelines. Proven track record of improving system uptime from 99.2% to 99.98% while reducing cloud infrastructure costs by $180,000 annually. Proficient in TypeScript, Next.js, Go, AWS, and WebRTC streaming.

---

## CORE COMPETENCIES
- **Languages**: TypeScript, JavaScript, Python, Go, SQL, HTML/CSS
- **Frameworks & Libraries**: React, Next.js, Node.js, Tailwind CSS, WebRTC, Agora SDK
- **Cloud & DevOps**: AWS (Lambda, ECS, S3), Docker, Kubernetes, CI/CD GitHub Actions
- **Data & Databases**: PostgreSQL, Supabase, Redis, DynamoDB

---

## PROFESSIONAL EXPERIENCE

### Senior Full Stack Engineer | Acme Technologies | Remote
*Jan 2023 – Present*
- Architected and deployed a WebRTC-based collaborative platform supporting 45,000 concurrent active users with sub-120ms glass-to-glass latency.
- Spearheaded the migration of legacy monolith API to serverless edge handlers, decreasing median page load latency by 42%.
- Mentored a cohort of 6 junior and mid-level engineers, establishing structured code review rubrics that reduced regression bug reports by 35%.

### Software Engineer | CloudScale Solutions | San Francisco, CA
*Jun 2020 – Dec 2022*
- Engineered high-concurrency event-driven data ingestion pipeline processing 12M daily records using Go, Kafka, and PostgreSQL.
- Implemented automated database connection pooling and query indexing that slashed P99 query latency from 850ms to 65ms.
- Collaborated with product designers to build responsive client dashboards, increasing weekly active user engagement by 28%.

---

## EDUCATION
**Bachelor of Science in Computer Science**
State University | Graduated Magna Cum Laude | 2016 – 2020
`,
    content: `
### What Makes an ATS-Friendly Resume?

Over 75% of resumes are filtered out before reaching a human recruiter due to non-standard columns, tables, graphic elements, or unreadable PDF fonts.

---

### The Golden Formula for Bullet Points
Every bullet point on your resume should follow Google's **X-Y-Z formula**:
> **"Accomplished [X], as measured by [Y], by doing [Z]"**

#### Bad Example:
- *"Worked on database performance and helped the backend team."*

#### Great Example (ATS Approved):
- *"Optimized PostgreSQL indexing and connection pooling, slashing P99 API response times by 68% across 12M daily queries."*

---

### Included Templates in This Kit:
1. **Senior Software & Distributed Systems Engineer**
2. **Product Manager & Technical Lead**
3. **Data Scientist & Machine Learning Specialist**
4. **Sales & Customer Solutions Architect**
5. **Early Career / New Graduate Clean Template**
`,
  },
  {
    id: "system-design-blueprint",
    title: "System Design Interview Communication Blueprint",
    description: "A battle-tested 45-minute communication blueprint for structuring technical architecture discussions with FAANG interviewers.",
    type: "guide",
    category: "technical",
    duration: "25 min read",
    rating: 4.9,
    reviewsCount: 512,
    featured: false,
    author: "Ex-Meta & Google Staff Engineers",
    downloadFileName: "System_Design_45Min_Blueprint.md",
    downloadContent: `# System Design 45-Minute Pacing Blueprint

- **Minute 0–5**: Scoping & Functional/Non-Functional Requirements
- **Minute 5–10**: Capacity Estimations & Back-of-the-Envelope Math
- **Minute 10–20**: High-Level Architecture (API Contracts, Core Data Schema)
- **Minute 20–35**: Deep Dive into Core Bottlenecks (Caching, Sharding, Consistency)
- **Minute 35–42**: Failure Modes, Observability, and Disaster Recovery
- **Minute 42–45**: Wrap-up, Trade-off Summary, and Interviewer Q&A
`,
    content: `
### The Core Challenge of System Design Interviews
In a system design interview, there is **no single correct answer**. Interviewers assess your ability to navigate trade-offs, communicate clearly under ambiguity, and drive the conversation.

---

### The 6-Phase 45-Minute Strategy

#### 1. Scope the Problem (00:00 – 05:00)
- Never start drawing boxes immediately.
- Clarify functional requirements (e.g., *"Can users post media or only text?"*).
- Clarify non-functional requirements (Availability vs. Consistency, P99 Latency targets, Read-heavy vs. Write-heavy).

#### 2. Scale & Capacity Estimation (05:00 – 10:00)
- Daily Active Users (DAU): e.g. 50M users.
- Read/Write ratio: e.g. 100:1 read-heavy.
- Storage projections: 50M * 5 posts/day * 500 bytes = ~125 GB/day = ~45 TB/year.
- Bandwidth estimates for ingress and egress.

#### 3. High-Level Architecture (10:00 – 20:00)
- Sketch API endpoints (e.g. \`POST /v1/posts\`, \`GET /v1/feed\`).
- Define the Data Model: SQL vs. NoSQL rationale.
- Draw the fundamental client -> Load Balancer -> Web Server -> DB flow.

#### 4. Component Deep Dives (20:00 – 35:00)
- Address the bottleneck your interviewer cares most about:
  - Cache strategies: Cache-aside vs. Write-through with Redis/Memcached.
  - Fan-out on write vs. Fan-out on read for feed timelines.
  - Partitioning keys: hashing vs. range-based sharding.

#### 5. Fault Tolerance & Resiliency (35:00 – 42:00)
- What happens when a master database crashes?
- Rate limiting to protect against DDoS (Token Bucket / Leaky Bucket).
- Circuit breaking and graceful degradation.

#### 6. Summary & Questions (42:00 – 45:00)
- Concisely summarize the primary trade-offs you made.
`,
  },
  {
    id: "salary-negotiation-scripts",
    title: "Salary Negotiation Masterclass & Exact Scripts",
    description: "Word-for-word negotiation scripts to counter lowball offers, negotiate signing bonuses, and secure 15-30% higher compensation.",
    type: "guide",
    category: "career",
    duration: "15 min read",
    rating: 4.9,
    reviewsCount: 378,
    featured: false,
    author: "Senior Tech Recruiter & Compensation Coaches",
    downloadFileName: "Salary_Negotiation_Scripts.md",
    downloadContent: `# Salary Negotiation Word-for-Word Scripts

## Script 1: Deflecting Early Salary Questions
"Right now I'm focused on finding the right role where I can make an immediate impact. Once we both determine I'm the best candidate for the position, I'm confident we can agree on a package that is competitive with current market rates for someone with my experience."

## Script 2: Counter-Offering When Initial Offer is Received
"Thank you so much for the offer! I am genuinely thrilled about the opportunity to join the team and tackle [specific project]. Based on my research on current market benchmarks for this seniority level, as well as the unique distributed systems expertise I bring, I was hoping to see a base salary closer to $165,000. If we can reach that number, I would be excited to sign immediately."
`,
    content: `
### The Fundamental Rule of Negotiation
**Never negotiate against yourself.** The candidate who gives a number first loses leverage. Always negotiate after the employer has fallen in love with your candidacy and extended an official offer.

---

### 3 High-Impact Scripts for Critical Moments

#### Script A: Deflecting "What are your salary expectations?" in Round 1
> *"I'm primarily focused on finding the best mutual fit for my skill set and where I can make a measurable impact. Once we establish that, I'm confident we'll reach a compensation number that reflects fair market value for the role."*

#### Script B: Countering an Official Verbal Offer
> *"Thank you so much! I'm genuinely enthusiastic about the team's vision and ready to hit the ground running. Looking at the total compensation, while the equity package is very compelling, the base salary is slightly below what I anticipated for this scope of responsibility. Based on market benchmarks and other discussions I'm currently having, I was aiming for $175,000 base. If we can bridge that gap, I'm ready to accept today."*

#### Script C: Negotiating a Signing Bonus When Base is Firm
> *"I understand that the base salary band has strict budget caps for this quarter. To bridge the gap and make up for the unvested equity I am leaving on the table at my current company, could we consider a one-time signing bonus of $20,000? That would make this an easy decision for me."*
`,
  },
  {
    id: "filler-words-vocal-cadence",
    title: "Eliminating Filler Words & Vocal Cadence Training",
    description: "An audio-guided masterclass on replacing 'um', 'uh', and 'like' with powerful 2-second pauses that command room authority.",
    type: "podcast",
    category: "vocal",
    duration: "14 min audio",
    rating: 4.7,
    reviewsCount: 198,
    featured: false,
    author: "Executive Voice & Speech Coaches",
    podcastDuration: "14:20",
    content: `
### Why We Use Filler Words
Filler words like *"um"*, *"uh"*, *"like"*, and *"you know"* occur when your brain processes your next thought faster than your vocal tract can articulate it. Your brain experiences silence as an emergency and fills the void with sound.

---

### The 3 Core Drills to Eliminate Fillers

#### Drill 1: The "2-Second Strategic Pause"
- Next time you finish a thought or an interviewer asks a question, count **"one-one-thousand, two-one-thousand"** internally before opening your mouth.
- To you, 2 seconds feels like an eternity. To the interviewer, it sounds like profound thoughtfulness and composure.

#### Drill 2: Diaphragmatic Breath Anchor
- Take a slow breath into your belly before speaking.
- Expelling air through supported abdominal muscles lowers your speaking tone by 10-15%, making you sound grounded and authoritative.

#### Drill 3: The "Period at the End of the Sentence"
- Avoid upward inflection (uptalk) at the end of statements where you sound like you are asking a question.
- Deliberately bring your vocal pitch downward at the end of each sentence to communicate certainty.
`,
  },
  {
    id: "question-bank-200",
    title: "Common Interview Question Bank with High-Scoring Sample Answers",
    description: "A categorized master collection of the top 50 behavioral and situational questions with analysis on what interviewers look for.",
    type: "template",
    category: "behavioral",
    duration: "50+ questions",
    rating: 4.8,
    reviewsCount: 624,
    featured: false,
    author: "SpeakForge Content Team",
    downloadFileName: "Top_50_Interview_Questions_Bank.md",
    downloadContent: `# Top 50 Behavioral Interview Questions Bank

### Category 1: Conflict & Collaboration
1. Tell me about a time you had a fundamental disagreement with a colleague or manager.
2. How do you handle working with a difficult stakeholder who refuses to provide feedback?
3. Describe an instance where your team missed an important deadline. How did you react?
4. Tell me about a time you gave constructive criticism to a teammate.

### Category 2: Leadership & Initiative
5. Tell me about a time you identified a problem that was outside your direct job description and solved it.
6. Give an example of a goal you failed to reach. What was the cause and what did you learn?
7. Describe a situation where you had to lead a project with ambiguous or incomplete requirements.
8. How do you motivate team members when project momentum stalls?

### Category 3: Adaptability & Problem Solving
9. Tell me about a time you had to pivot your entire strategy on short notice.
10. Describe a high-pressure situation where you made a critical decision without all the data.
`,
    content: `
### How to Use This Question Bank

Rather than memorizing scripted answers, map your career experiences to **5-7 core versatile stories**. A single story about resolving an outage can answer questions about leadership, technical failure, problem-solving, and communication!

---

### The 4 High-Frequency Interview Categories:

1. **Conflict & Collaboration**: Assessing emotional intelligence, empathy, and constructive candor.
2. **Leadership & Initiative**: Proving you don't just wait for tickets to be assigned to you.
3. **Failure & Resilience**: Testing your humility, honesty, and continuous learning mindset.
4. **Prioritization Under Pressure**: Verifying how you make trade-offs when resources are tight.
`,
  },
  {
    id: "thank-you-email-templates",
    title: "Post-Interview Follow-Up & Thank You Email Templates",
    description: "High-impact follow-up templates that stand out from generic notes by referencing specific technical conversations.",
    type: "template",
    category: "career",
    duration: "4 templates",
    rating: 4.9,
    reviewsCount: 260,
    featured: false,
    author: "SpeakForge Career Advisory",
    downloadFileName: "Post_Interview_Thank_You_Templates.md",
    downloadContent: `# Post-Interview Thank You Email Templates

## Template 1: Same-Day Strategic Follow-Up
Subject: Thank you – [Role Name] Interview with [Your Name]

Hi [Interviewer Name],

Thank you for taking the time to speak with me today regarding the [Role Title] position. I thoroughly enjoyed our conversation, especially our discussion about [specific topic discussed, e.g., how the team handles database sharding on AWS].

Our discussion further confirmed my excitement about joining [Company Name]. I'm confident my background in [Your Key Skill] can help the team achieve [specific goal mentioned in call].

Please let me know if you need any additional information from my side. Looking forward to the next steps!

Best regards,
[Your Name]
[Your Phone Number]
[Your LinkedIn Profile]
`,
    content: `
### Why Most Thank You Notes Fail
90% of candidates send generic two-sentence thank-you notes: *"Thanks for your time, I look forward to hearing from you."*

---

### The 3 Rules of a Winning Post-Interview Note:
1. **Send within 6 to 18 hours** of the interview.
2. **Reference a specific topic or joke** shared during the conversation to prove active listening.
3. **Add one fresh perspective**: E.g., *"After our discussion on microservice observability, I re-read the paper on OpenTelemetry tracing and thought this pattern could address the latency spike we discussed."*
`,
  },
]
