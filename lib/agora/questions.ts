import { InterviewRole, InterviewScenario, InterviewDifficulty } from "./types"

export interface RoleQuestionScript {
  greeting: string
  questions: string[]
  probingFollowUps: {
    lackMetrics: string
    lackAction: string
    general: string
  }
}

export const ROLE_INTERVIEW_SCRIPTS: Record<
  string,
  Record<string, RoleQuestionScript>
> = {
  "Product Manager": {
    "Behavioral & Culture Fit": {
      greeting:
        "Hello! I'm your SpeakForge interviewer. Today we're conducting a Product Management behavioral interview focusing on stakeholder alignment, customer empathy, and product prioritization. To get started, please introduce yourself and tell me about a product you championed from conception to launch.",
      questions: [
        "Tell me about a time you had to resolve a contentious disagreement between engineering and business stakeholders regarding product scope or timelines. How did you align them?",
        "Can you describe a scenario where you used quantitative data and qualitative user research to fundamentally change the direction of a product feature?",
        "Tell me about a product launch or feature that failed to meet its target metrics. What went wrong, and what concrete lessons did you take forward?",
        "How do you say 'no' to an influential customer or executive requesting a custom feature that diverges from your core product strategy?",
      ],
      probingFollowUps: {
        lackMetrics:
          "That gives good context. What specific quantitative metrics or KPIs did you track to prove the outcome?",
        lackAction:
          "Understood. What were the specific actions that YOU personally drove versus what the broader engineering team handled?",
        general:
          "Interesting perspective. If you had to make that product decision again today with tighter constraints, what would you do differently?",
      },
    },
    "Technical Architecture & Design": {
      greeting:
        "Hello! Welcome to your Technical Product Management interview. We'll evaluate how you evaluate engineering feasibility, API contracts, and system trade-offs. To start, walk me through how you partner with engineering architects when defining technical requirements.",
      questions: [
        "How would you design the data model and API strategy for a high-traffic notification engine that supports push, email, and SMS?",
        "Tell me about a time an engineering team informed you that a requested feature would require months of technical debt refactoring. How did you negotiate and phase the delivery?",
        "Imagine an API endpoint you rely on is experiencing intermittent P99 latency spikes of over 2 seconds. How do you assess the user impact and prioritize mitigation with your tech lead?",
        "How do you evaluate whether to build an internal infrastructure capability from scratch versus buying and integrating a third-party SaaS vendor?",
      ],
      probingFollowUps: {
        lackMetrics: "What latency or throughput thresholds did you establish as acceptance criteria?",
        lackAction: "What role did you personally play in deciding the architecture trade-offs?",
        general: "How did that technical choice impact your long-term developer velocity?",
      },
    },
    "Problem Solving & Situational": {
      greeting:
        "Welcome! In this Product Management problem-solving session, we'll test your root-cause diagnosis and analytical frameworks. Let's start: introduce your product background and analytical philosophy.",
      questions: [
        "Imagine our core product's 30-day user retention rate dropped by 12% over the last two weeks with no new releases. Walk me through your step-by-step diagnostic framework.",
        "How would you prioritize three competing initiatives: paying down critical technical debt, building the #1 most-requested enterprise feature, or launching an experimental AI feature?",
        "If our top competitor launched an identical feature to yours at half the price, how would you evaluate our defensive product strategy?",
        "How do you determine the north star metric for a two-sided marketplace product during its early growth phase?",
      ],
      probingFollowUps: {
        lackMetrics: "How would you measure confidence intervals and statistical significance before making that decision?",
        lackAction: "What exact step would you take first in the first 24 hours?",
        general: "What are the primary secondary risks associated with that recommendation?",
      },
    },
    "Executive Presentation & Pitch": {
      greeting:
        "Welcome! Today we will evaluate your executive presence, persuasive clarity, and ability to pitch high-stakes product bets to leadership. To kick off, deliver a concise 1-minute elevator pitch for a product opportunity you believe in.",
      questions: [
        "Imagine you are presenting to the CEO and CFO to secure a $2M budget increase for your product line. How do you articulate the ROI and risk mitigation?",
        "How do you structure a quarterly product vision presentation to keep both technical engineers and commercial sales leaders excited and aligned?",
        "Pitch me a defensive strategy against commoditization in our product category. What makes our moat defensible?",
      ],
      probingFollowUps: {
        lackMetrics: "Can you frame the financial return or unit economics more explicitly?",
        lackAction: "How do you personally handle intense skepticism from a board member during the pitch?",
        general: "What is the single strongest counter-argument to your proposal, and how do you dismantle it?",
      },
    },
  },

  "Software Engineer": {
    "Behavioral & Culture Fit": {
      greeting:
        "Hello! I'm your SpeakForge interviewer. Today we'll be practicing behavioral communication for a Software Engineer role, focusing on collaboration, technical ownership, and problem solving. To start, please introduce yourself and share a technical project you loved working on.",
      questions: [
        "Tell me about the most challenging production bug or outage you were tasked with resolving. How did you diagnose it under pressure?",
        "Describe a time you had a strong technical disagreement with a senior teammate or architect about code design. How did you resolve it?",
        "Can you share an experience where you had to balance delivering code quickly versus maintaining clean architecture and comprehensive unit tests?",
        "Tell me about a time you received constructive criticism on a code review or design doc that initially felt frustrating. How did you respond?",
      ],
      probingFollowUps: {
        lackMetrics: "What were the measurable outcomes—like error rates, latency reduction, or uptime percentages?",
        lackAction: "What was your specific individual contribution in writing or deploying that fix?",
        general: "What key architectural lesson did that experience teach you about distributed systems?",
      },
    },
    "Technical Architecture & Design": {
      greeting:
        "Welcome to your Software Engineering technical architecture session. We'll explore system boundaries, scalability trade-offs, and reliability patterns. When you're ready, tell me about the architecture of a high-scale service you've built.",
      questions: [
        "How would you design a distributed URL shortening service handling 100,000 read requests per second with high availability?",
        "Walk me through how you choose between SQL and NoSQL databases for a real-time collaborative workspace application.",
        "Tell me about a time you optimized a slow database query or bottlenecked service. What profiling tools and techniques did you use?",
        "How do you implement reliable asynchronous task processing with idempotent retries in an event-driven architecture?",
      ],
      probingFollowUps: {
        lackMetrics: "What were the P99 latency numbers and memory bounds you observed?",
        lackAction: "Which specific database indexes, connection pools, or caching mechanisms did you configure?",
        general: "How would this architecture behave if one availability zone experienced a catastrophic network partition?",
      },
    },
    "Problem Solving & Situational": {
      greeting:
        "Welcome! In this situational engineering session, we'll evaluate how you reason through ambiguity and sudden technical crises. To begin, tell me how you approach unfamiliar legacy codebases.",
      questions: [
        "Your deployment pipeline fails right before an urgent Friday release, and the primary author is offline. Walk me through your triage protocol.",
        "How do you identify whether an intermittent memory leak in a microservice is caused by application code, uncollected references, or a database connection pool leak?",
        "Tell me about a time you had to rapidly ramp up on an unfamiliar framework or language to ship a mission-critical deliverable.",
      ],
      probingFollowUps: {
        lackMetrics: "How did you monitor memory heap dumps or CPU utilization during the incident?",
        lackAction: "What rollback or canary gating actions did you execute first?",
        general: "What safeguards did you implement in the CI/CD pipeline to guarantee it never repeats?",
      },
    },
    "Executive Presentation & Pitch": {
      greeting:
        "Welcome! We'll practice presenting complex technical proposals to business and leadership stakeholders. Start by giving me a 90-second non-technical explanation of a complex distributed system concept.",
      questions: [
        "How would you justify allocating an entire engineering sprint to refactoring and paying down technical debt to a non-technical VP of Product?",
        "Present your proposal for migrating our on-premise infrastructure to a cloud-native serverless architecture. Highlight cost vs. reliability trade-offs.",
        "Pitch an engineering-led innovation hackathon to executive leadership in under 2 minutes.",
      ],
      probingFollowUps: {
        lackMetrics: "How would you translate reduced technical debt into reduced customer churn or revenue impact?",
        lackAction: "What specific risk mitigations did you promise leadership?",
        general: "How did you ensure the business stakeholders felt heard and valued?",
      },
    },
  },

  "System Architect": {
    "Technical Architecture & Design": {
      greeting:
        "Welcome to your System Architecture interview. Today we will dive deep into distributed consensus, event-driven scalability, and multi-region fault tolerance. To begin, introduce your architecture experience and biggest system scale to date.",
      questions: [
        "When designing for 99.999% availability, how do you handle data synchronization and consistency across geographically distributed database clusters?",
        "Can you walk me through your strategy for decomposing a 10-year-old monolithic application into event-driven microservices without disrupting live production traffic?",
        "How do you approach multi-tier caching, cache invalidation, and mitigating thundering herd or cache stampede problems under sudden 10x traffic spikes?",
        "Describe your architectural framework for disaster recovery, RPO, and RTO across multi-cloud or hybrid environments.",
      ],
      probingFollowUps: {
        lackMetrics: "What were your target RPO and RTO numbers, and what P99 latency SLA did you guarantee?",
        lackAction: "What exact consensus protocol or message broker configuration did you prescribe?",
        general: "How did you balance CAP theorem trade-offs between consistency and partition tolerance in that design?",
      },
    },
    "Behavioral & Culture Fit": {
      greeting:
        "Hello! In this architecture leadership interview, we'll evaluate how you mentor principal engineers, govern architecture decision records (ADRs), and guide cross-team strategy. Please introduce your leadership background.",
      questions: [
        "Tell me about a time multiple senior engineering leads had fundamentally opposing views on an architecture standard. How did you build consensus?",
        "How do you prevent 'architecture astronaut' syndrome and ensure your technical blueprints remain grounded in practical implementation reality?",
        "Describe an architecture decision you championed that you later realized was suboptimal. How did you course-correct?",
      ],
      probingFollowUps: {
        lackMetrics: "How did you measure the adoption rate and developer satisfaction across teams?",
        lackAction: "What was your personal governance process to finalize the architectural standard?",
        general: "What safeguards did you establish to prevent friction in future technology selections?",
      },
    },
  },

  "Data Scientist": {
    "Behavioral & Culture Fit": {
      greeting:
        "Hello! I'm your SpeakForge interviewer. Today we'll assess your data science communication, model governance, and cross-functional impact. Please introduce yourself and describe a data science project you're most proud of.",
      questions: [
        "Tell me about a time your machine learning model performed exceptionally well offline during validation, but degraded significantly when deployed to live users. How did you diagnose drift?",
        "How do you communicate complex statistical models, confidence intervals, and false positive rates to non-technical business executives?",
        "Describe an instance where business leaders wanted to use AI for a problem that was better solved by simple heuristics or rules. How did you advise them?",
        "Can you share an experience where you identified data bias or ethical concerns in training datasets? How did you mitigate it?",
      ],
      probingFollowUps: {
        lackMetrics: "What specific metric—such as AUC-ROC, F1 score, or precision at k—did you optimize for, and why?",
        lackAction: "What feature engineering or data pipeline changes did you personally implement?",
        general: "How did you establish continuous monitoring for concept drift and covariate shift?",
      },
    },
    "Technical Architecture & Design": {
      greeting:
        "Welcome! In this technical Data Science interview, we'll examine MLOps, real-time feature stores, and model inference pipelines. To start, walk me through an end-to-end ML pipeline you architected from training to production serving.",
      questions: [
        "How would you design a real-time recommendation engine that serves personalized recommendations within 50 milliseconds of user activity?",
        "Walk me through the architectural differences between batch inference and streaming inference, and when you would choose each.",
        "How do you structure A/B testing infrastructure to prevent sample ratio mismatches and user contamination across treatment groups?",
      ],
      probingFollowUps: {
        lackMetrics: "What was your inference latency SLA and what batching window did you choose?",
        lackAction: "What feature store and caching layer did you select, and why?",
        general: "How did you guarantee reproducible training runs and model artifact lineage?",
      },
    },
  },

  "Sales & Marketing Lead": {
    "Executive Presentation & Pitch": {
      greeting:
        "Welcome! Today we will evaluate your commercial acumen, executive pitching, and go-to-market storytelling. To kick off, walk me through your sales methodology and a flagship deal or campaign you closed.",
      questions: [
        "Imagine an enterprise prospect tells you that your competitor is 35% cheaper and offers more features out of the box. How do you pivot the conversation to your unique value proposition?",
        "How do you tailor a high-stakes pitch when the room contains both a CFO focused on hard dollar ROI and a CTO concerned with security and compliance?",
        "Tell me about a quarter where pipeline generation was lagging by 25%. What immediate tactical adjustments did you execute across your team to recover?",
        "Deliver a 90-second pitch for our core product as if I am an enterprise buyer who has never heard of us.",
      ],
      probingFollowUps: {
        lackMetrics: "What was the final contract value (ACV/ARR) and conversion rate improvement?",
        lackAction: "What specific objection-handling strategy did you personally execute in the meeting?",
        general: "How did you shorten the sales cycle and navigate procurement security reviews?",
      },
    },
    "Behavioral & Culture Fit": {
      greeting:
        "Hello! In this commercial leadership session, we will examine quota management, team motivation, and cross-functional collaboration. Please introduce yourself and your leadership background.",
      questions: [
        "Tell me about a deal you lost in the final stages. What was the post-mortem analysis, and how did you share those learnings with product marketing?",
        "How do you handle a high-performing account executive whose behavior is negatively impacting team morale?",
        "Describe a time you collaborated closely with product managers to prioritize customer requests that directly unblocked an enterprise pipeline.",
      ],
      probingFollowUps: {
        lackMetrics: "What was the revenue impact or win-rate variance you achieved?",
        lackAction: "What specific coaching conversation did you lead?",
        general: "What system did you institute to ensure the feedback loop with product remained strong?",
      },
    },
  },

  "Leadership & Management": {
    "Behavioral & Culture Fit": {
      greeting:
        "Welcome to your Leadership & Management interview. Today we'll evaluate team empowerment, organizational scaling, conflict resolution, and performance management. When you're ready, please share your leadership philosophy and team scale.",
      questions: [
        "Tell me about a time you had to lead your team through an abrupt organizational restructuring or major corporate strategy pivot. How did you maintain velocity and morale?",
        "Can you share an experience where you managed an underperforming team member? How did you identify the root cause, and what was the outcome?",
        "Describe a fundamental disagreement between two of your strongest senior leaders. How did you intervene to resolve the friction without alienating either person?",
        "How do you balance strategic long-term organizational goals with immediate quarterly delivery commitments?",
      ],
      probingFollowUps: {
        lackMetrics: "How did team retention, eNPS scores, or delivery throughput change following your intervention?",
        lackAction: "What exact framework did you use to conduct the one-on-one alignment sessions?",
        general: "Looking back, what leadership habit would you adjust in handling similar organizational friction?",
      },
    },
    "Problem Solving & Situational": {
      greeting:
        "Welcome! In this executive situational interview, we'll evaluate how you make high-stakes managerial trade-offs under pressure. To start, walk me through how you prioritize leadership interventions across your organization.",
      questions: [
        "Your top-performing technical lead threatens to resign unless their compensation is doubled immediately, which would create severe equity disparities across the department. How do you handle this?",
        "A critical initiative is 3 weeks behind schedule, leadership is demanding updates, and your team is showing clear signs of burnout. What is your immediate 48-hour plan?",
        "How do you evaluate whether a struggling project should be given additional resources or cleanly shut down?",
      ],
      probingFollowUps: {
        lackMetrics: "What quantitative metrics did you present to executive leadership?",
        lackAction: "What conversation did you have with the individual first?",
        general: "How did you manage the ripple effect across the rest of the organization?",
      },
    },
  },
}

/**
 * Get tailored script, opening greeting, and sequence of questions for any role, scenario, and difficulty.
 */
export function getInterviewScript(
  role: InterviewRole | string,
  scenario: InterviewScenario | string,
  difficulty: InterviewDifficulty | string = "Intermediate"
): RoleQuestionScript {
  const roleScripts = ROLE_INTERVIEW_SCRIPTS[role] || ROLE_INTERVIEW_SCRIPTS["Software Engineer"]
  const scenarioScript =
    roleScripts[scenario] ||
    roleScripts["Behavioral & Culture Fit"] ||
    Object.values(roleScripts)[0]

  // If difficulty is Advanced, add an adversarial constraint to questions
  if (difficulty === "Advanced") {
    return {
      ...scenarioScript,
      questions: scenarioScript.questions.map(
        (q) => `${q} Please be specific about the technical trade-offs, metrics, and secondary failure modes.`
      ),
    }
  }

  // If difficulty is Beginner, add an encouraging hint
  if (difficulty === "Beginner") {
    return {
      ...scenarioScript,
      questions: scenarioScript.questions.map(
        (q) => `${q} Take your time and feel free to use the STAR method (Situation, Task, Action, Result).`
      ),
    }
  }

  return scenarioScript
}
