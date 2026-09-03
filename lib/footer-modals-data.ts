export type FooterModalType =
  | "integrations"
  | "changelog"
  | "about"
  | "blog"
  | "careers"
  | "contact"
  | "privacy"
  | "terms"
  | "cookies"
  | null

export const CHANGELOG_ITEMS = [
  {
    version: "v2.4.0",
    date: "Current Release",
    badge: "Latest",
    title: "Global Community Leaderboard & Adaptive Role-Specific Voice Interviewer",
    features: [
      "Target Role & Scenario Binding: Interviewer questions adapt specifically to Product Managers, Software Engineers, System Architects, Data Scientists, and Executives.",
      "Adaptive Probing Engine: Detects when candidate answers lack concrete metrics or STAR structure, prompting intelligent follow-ups.",
      "Global Community Leaderboard (/dashboard/leaderboard): Live ranking of community members with Top-3 podium and dynamic user slotting.",
      "Public Achievement Showcase: Click any candidate to inspect their unlocked badges, practice streaks, and average voice scores.",
    ],
  },
  {
    version: "v2.3.0",
    date: "August 2026",
    badge: "Major",
    title: "Real-Time Agora WebRTC Voice Engine & Audio Telemetry",
    features: [
      "Low-latency bidirectional audio streaming via Agora WebRTC SDK.",
      "Continuous Speech Recognition with auto-silence turn segmentation.",
      "Acoustic spectral visualizer with real-time dB energy bars.",
      "Automatic session recording into Supabase database with WPM and filler word calculation.",
    ],
  },
  {
    version: "v2.2.0",
    date: "July 2026",
    badge: "Enhancement",
    title: "Dynamic Dark & Light Theming & Web Audio Chime Testing",
    features: [
      "Universal theme switching with instant system preference sync.",
      "Web Audio API synthesized test chime for speaker calibration.",
      "Persistent user settings synced to Supabase user_settings table.",
    ],
  },
  {
    version: "v2.1.0",
    date: "June 2026",
    badge: "New Feature",
    title: "Interactive Learning Resources & ATS Resume Templates",
    features: [
      "Real comprehensive interview guides: STAR Method, 45-min System Design Blueprint, and Salary Negotiation Scripts.",
      "ATS-compliant software engineering and product management resume templates with 1-click clipboard copy.",
      "Embedded masterclass video reader modal.",
    ],
  },
]

export const INTEGRATIONS_LIST = [
  {
    name: "Agora WebRTC Real-Time Audio",
    category: "Voice Engine",
    status: "Active & Connected",
    description: "Sub-200ms ultra-low latency audio channels with acoustic echo cancellation, automatic gain control, and noise suppression.",
    tags: ["WebRTC", "Audio", "Agora RTC NG"],
  },
  {
    name: "Supabase Cloud Database & Auth",
    category: "Authentication & Storage",
    status: "Active & Connected",
    description: "PostgreSQL database with Row-Level Security, secure session tokens, and instant profile management.",
    tags: ["PostgreSQL", "RLS", "Supabase Auth"],
  },
  {
    name: "Web Speech & Acoustic Telemetry",
    category: "Speech Recognition",
    status: "Active & Connected",
    description: "Real-time speech-to-text with interim streaming, acoustic decibel analyzer, and instant filler-word detection algorithms.",
    tags: ["SpeechRecognition", "AudioContext", "AnalyserNode"],
  },
  {
    name: "AI Natural Language Evaluator",
    category: "Cognitive AI",
    status: "Active & Connected",
    description: "Contextual feedback generator computing communication clarity, confidence indexes, and structure scoring across candidate responses.",
    tags: ["LLM", "Evaluation", "STAR Scoring"],
  },
]

export const BLOG_POSTS = [
  {
    id: 1,
    title: "Mastering the STAR Method: The FAANG Behavioral Blueprint",
    readTime: "6 min read",
    date: "Sep 2026",
    category: "Interview Strategy",
    snippet: "How top candidates turn ordinary engineering and management stories into high-impact narratives that get hired at Google, Meta, and Stripe.",
    content: `The STAR method (Situation, Task, Action, Result) is the gold standard for behavioral interviews. Most candidates fail not because their stories lack merit, but because they spend 70% of their time describing the Situation and Task, and only 10% on their specific Actions and quantified Results.

1. Situation (15%): Set the stage in 2-3 sentences. Identify the company, the timeframe, and the exact business risk.
2. Task (10%): What was your specific mandate? What made this problem difficult?
3. Action (50%): Use 'I', not 'we'. Detail your technical or leadership decisions, trade-offs made, and how you persuaded skeptics.
4. Result (25%): Quantify everything. Did latency drop by 40%? Did conversion increase by $1.2M? What was the lasting architectural or organizational impact?`,
  },
  {
    id: 2,
    title: "Acoustic Telemetry: Why Pace and Filler Words Determine Executive Presence",
    readTime: "5 min read",
    date: "Aug 2026",
    category: "Voice Science",
    snippet: "Analyzing over 50,000 interview recordings reveals the exact sweet spot for conversational pace (130-160 WPM) and how micro-pauses replace 'um' and 'like'.",
    content: `When interviewers assess 'confidence', they are primarily responding to vocal acoustic cues rather than resume pedigree.

Research shows that the highest-scoring interview candidates maintain an average pace of 135 to 155 words per minute (WPM). When pace exceeds 175 WPM, interviewers perceive anxiety; when it drops below 110 WPM, they perceive a lack of command.

Crucially, replacing filler words ('um', 'uh', 'you know', 'like') with intentional 1.5-second pauses makes candidates appear thoughtful, deliberate, and authoritative. SpeakForge measures these micro-pauses in real time so you can build muscle memory before stepping into the room.`,
  },
  {
    id: 3,
    title: "The 45-Minute System Design Playbook: Pacing Your Interview",
    readTime: "8 min read",
    date: "Aug 2026",
    category: "Architecture",
    snippet: "A time-budgeted framework to design distributed, highly available systems without running out of time or missing key trade-offs.",
    content: `System design interviews fail when candidates jump into drawing database tables in the first 5 minutes. 

Follow this strict 45-minute breakdown:
- 0-5 min: Requirements Clarification & Scope (Functional & Non-Functional, DAU, read/write ratios).
- 5-10 min: Capacity Estimation (Storage, Throughput QPS, Bandwidth).
- 10-25 min: High-Level Architecture (API endpoints, Core Services, Caching, DB choice).
- 25-38 min: Deep Dive & Bottlenecks (Partitioning, Multi-region failover, Rate limiting).
- 38-45 min: Wrap-up & Trade-offs (Monitoring, Observability, SLA guarantees).`,
  },
]

export const CAREER_POSITIONS = [
  {
    title: "Senior Full-Stack Engineer (Next.js & Supabase)",
    department: "Engineering",
    location: "Remote (Global)",
    type: "Full-Time",
    experience: "4+ years",
    description: "Lead the frontend architecture of SpeakForge, implementing rich real-time UI components, WebRTC streaming pipelines, and high-performance serverless workflows.",
  },
  {
    title: "Staff WebRTC & Audio Systems Engineer",
    department: "Infrastructure",
    location: "Remote (US / EU)",
    type: "Full-Time",
    experience: "5+ years",
    description: "Design and optimize sub-150ms real-time audio transmission channels, acoustic cancellation algorithms, and real-time voice synthesis streaming pipelines.",
  },
  {
    title: "Speech & AI NLP Research Scientist",
    department: "AI & Data",
    location: "San Francisco / Remote",
    type: "Full-Time",
    experience: "3+ years",
    description: "Train and fine-tune behavioral interview assessment models, tone/emotion classifiers, and dynamic real-time conversational agents.",
  },
  {
    title: "Product Designer (Design Systems & Micro-Interactions)",
    department: "Design",
    location: "Remote (Global)",
    type: "Full-Time",
    experience: "3+ years",
    description: "Craft state-of-the-art interactive feedback visualizations, dark mode interfaces, and gamified learner progress experiences.",
  },
]
