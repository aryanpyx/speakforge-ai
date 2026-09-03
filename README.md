<div align="center">

# 🎙️ SpeakForge

### *The Real-Time AI Voice & Communication Mastery Flight Simulator*

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-speakforge--ai.netlify.app-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://speakforge-ai.netlify.app/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.2.0-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Agora WebRTC](https://img.shields.io/badge/Agora-WebRTC_Voice-099DFD?style=for-the-badge&logo=agora&logoColor=white)](https://www.agora.io/)
[![Supabase](https://img.shields.io/badge/Supabase-Database_&_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

<br />

> **High-stakes interviews are an acoustic and cognitive performance, not just a resume test.**  
> SpeakForge provides an ultra-low-latency, interactive AI voice interviewer that listens, adapts in real-time, scores vocal metrics (WPM, filler words, clarity), and ranks candidates globally.

---

### 🌐 [**Experience Live App → https://speakforge-ai.netlify.app/**](https://speakforge-ai.netlify.app/)

---

</div>

<br />

## 🌟 Executive Summary

**SpeakForge** transforms job interview preparation from passive flashcard reading into a high-intensity, realistic simulation. Built with **Next.js 16**, **Agora WebRTC audio channels**, **Web Audio API acoustic decibel analysis**, and **Supabase Row-Level Security**, SpeakForge offers candidates an intelligent, real-time voice sparring partner.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SPEAKFORGE ARCHITECTURE                         │
└────────────────────────────────────────────────────────────────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
  [ 🎙️ Browser Client ]                             [ ☁️ Cloud Services ]
  ├─ Agora RTC Audio Pipeline                      ├─ Agora Gateway / Token Minting
  ├─ Web Audio API (Spectral Analyzer)             ├─ Supabase Auth & Session Storage
  ├─ Continuous Speech Recognition                 ├─ PostgreSQL RLS Database
  └─ Adaptive Question Engine                      └─ Netlify Edge Runtime (Next.js)
```

---

## 🚀 Key Features

### 1. 🎙️ Ultra-Low Latency Voice Agent (Agora WebRTC)
- **Real-Time Bidirectional Audio**: Sub-200ms audio communication using Agora's enterprise WebRTC real-time network.
- **Acoustic Echo Cancellation (AEC)**, Automatic Gain Control (AGC), and Noise Suppression (ANS) to guarantee crystal-clear capture.
- **Dynamic Spectral Visualizer**: 64-band FFT audio visualizer rendering live decibel energy bars during candidate turns.
- **Auto-Silence Turn Detection**: Intelligent 2.5-second silence debounce that naturalizes human-AI conversational turn-taking.

### 2. 🎯 Role & Scenario-Specific Question Engine
The AI interviewer doesn't ask generic prompts. It adapts dynamically based on user configuration:
- **Target Roles**: `Product Manager`, `Software Engineer`, `System Architect`, `Data Scientist`, `Sales & Marketing Lead`, `Leadership & Management`.
- **Scenarios**: `Behavioral & Culture Fit`, `Technical Architecture & Design`, `Problem Solving & Situational`, `Executive Pitch`.
- **Difficulty Scaling**:
  - **Beginner**: Guided STAR structure prompts and encouraging cadence.
  - **Intermediate**: Standard FAANG / Fortune 500 evaluation rigor.
  - **Advanced**: Probing adversarial constraints (*"Assume latency doubled and 10x throughput, what is your secondary failure mode?"*).
- **Adaptive Probing**: If an answer lacks concrete numbers, KPIs, or individual ownership ("we" vs "I"), the AI pauses the script to probe deeper.

### 3. 📊 Real-Time Acoustic & Vocal Telemetry
- **Words Per Minute (WPM)**: Pacing calibration targeting the optimal 130–160 WPM conversational zone.
- **Instant Filler Word Detection**: Tracks occurrences of *"um"*, *"uh"*, *"like"*, *"you know"*, *"actually"*, and *"basically"*.
- **Confidence & Clarity Index**: Algorithmic scoring evaluating response structure and pause frequency.
- **STAR Method Breakdown**: Evaluates Situation, Task, Action, and Result balance.

### 4. 🏆 Global Community Leaderboard & Showcase (`/dashboard/leaderboard`)
- **Live Peer Rankings**: Candidates ranked globally by achievement points, completed sessions, and practice streaks.
- **Top-3 Podium**: Visual gold, silver, and bronze podium highlighting the top performers.
- **Dynamic User Insertion**: Slots the authenticated user with a glowing **"You"** badge and exact rank gap telemetry (*"35 pts to pass Sarah Jenkins"*).
- **Public Achievement Showcase**: Click any candidate to open their detailed portfolio of unlocked badges, average scores, and recent milestones.

### 5. 📚 Real Learning Resources & ATS Resume Hub (`/dashboard/resources`)
- **1-Click ATS Resume Templates**: Tested, ATS-compliant Software Engineering and Product Management resumes with **Copy to Clipboard** and **Download .md**.
- **Interactive Masterclass Guides**:
  - The FAANG STAR Method Mastery Guide
  - The 45-Minute System Design Blueprint
  - High-Stakes Salary Negotiation Scripts
  - Body Language & Virtual Executive Presence
- **Embedded Video Masterclass Player**: Full-screen reader with video breakdowns.

### 6. 🌗 Adaptive Theme System & Speaker Calibration (`/dashboard/settings`)
- **Universal Light / Dark / System Mode**: Glassmorphism with adaptive dark backgrounds, zero washed-out elements, and persistent sync.
- **Web Audio API Speaker Chime**: Synthesized dual-frequency chime (440Hz / 880Hz) to test output volume before calls.
- **1-Click Theme Toggles**: Placed on the landing page navbar, mobile drawer, and dashboard header.

### 7. 🔗 Fully Interactive Footer Ecosystem
- **Integrations**: Live telemetry cards for Agora RTC, Supabase, Web Audio API, and Gemini.
- **Changelog**: Complete version history from v2.1.0 to v2.4.0.
- **Company Modals**: About Us, Masterclass Blog reader, Careers board (with 1-click email apply), and Contact Form.
- **Legal Policies**: Comprehensive Privacy Policy (voice encryption & zero third-party data sales), Terms of Service, and Cookie Policy.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16.2.0 (App Router) | Server-rendered pages, API routes, and optimized streaming |
| **Language** | TypeScript 5 | Strict static typing and interface contracts |
| **Styling & Design** | Tailwind CSS v4 & Vanilla CSS | Curated HSL color palette, dark glassmorphism, responsive tokens |
| **Real-Time Voice** | Agora WebRTC (`agora-rtc-sdk-ng`) | Bidirectional sub-200ms low-latency audio transmission |
| **Token Minting** | `agora-token` | Dynamic RTC channel token generation on the server |
| **Database & Auth** | Supabase (`@supabase/ssr`) | PostgreSQL with Row-Level Security and secure session cookies |
| **Acoustic Processing** | Web Audio API (`AudioContext`) | FFT frequency bin analysis, spectral decibel meter, speaker chime |
| **Speech-to-Text** | Web Speech API | Continuous interim transcription and auto-silence turn segmentation |
| **Component Primitives** | Radix UI (`@radix-ui/*`) | Accessible dialogs, dropdowns, sliders, tabs, and modals |
| **Motion & Animation** | Framer Motion | Fluid micro-interactions, podium animations, and page transitions |
| **Theming** | `next-themes` | Instant zero-flicker light/dark/system mode switching |
| **Deployment** | Netlify | Global CDN edge network, automated continuous deployments |

---

## 📂 Project Structure

```bash
SpeakForge/
├── app/
│   ├── api/
│   │   ├── generate-agora-token/    # Server route: Agora RTC token generation
│   │   ├── invite-agent/            # Server route: Role-tailored system prompt & greeting
│   │   └── stop-conversation/       # Server route: RTC channel teardown
│   ├── dashboard/
│   │   ├── achievements/            # Dynamic achievements & badge unlock engine
│   │   ├── analytics/               # Real session metrics, WPM, and score progression
│   │   ├── help/                    # Searchable Help Center & FAQ portal
│   │   ├── leaderboard/             # Global community rankings & peer showcase
│   │   ├── practice/                # Interactive chat-based mock interview
│   │   ├── profile/                 # Real user statistics & session history
│   │   ├── resources/               # ATS resume templates & masterclass guides
│   │   ├── settings/                # Themes, speaker chime test, volume controls
│   │   ├── voice/                   # Agora WebRTC real-time voice training room
│   │   └── page.tsx                 # Main user command center with live stats
│   ├── login/ & signup/             # Supabase authentication pages
│   ├── globals.css                  # Tailwind v4 tokens & dark glassmorphism
│   ├── layout.tsx                   # Root layout with ThemeProvider & SupabaseProvider
│   └── page.tsx                     # Landing page with interactive hero & footer
├── components/
│   ├── dashboard/                   # Sidebar, header, charts, chat interface
│   ├── landing/                     # Hero, features, testimonials, navbar, footer modals
│   ├── ui/                          # Radix UI design system primitives
│   ├── theme-provider.tsx           # next-themes integration wrapper
│   └── theme-toggle.tsx             # 1-click Sun/Moon animated toggle button
├── lib/
│   ├── agora/
│   │   ├── client.ts                # Agora WebRTC audio session manager & turn detection
│   │   ├── questions.ts             # Curated questions mapped by role, scenario & difficulty
│   │   └── types.ts                 # TypeScript contracts for voice states & metrics
│   ├── leaderboard-data.ts          # Community candidate rankings & achievement portfolios
│   ├── resources-data.ts            # ATS resume templates & interview masterclasses
│   ├── footer-modals-data.ts        # Changelog, integrations, blog, and legal documents
│   ├── sessions.ts                  # Persistent session engine (Supabase + localStorage)
│   └── supabase/                    # Client, server, and middleware Supabase instances
├── netlify.toml                     # Netlify build configuration & Node 20 runtime flags
└── package.json
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Node.js**: v18+ or v20+ (recommended)
- **pnpm** (or npm / yarn)
- **Supabase Account**: (Free tier at [supabase.com](https://supabase.com))
- **Agora Account**: (Free tier at [agora.io](https://www.agora.io))

### 1. Clone the Repository
```bash
git clone https://github.com/aryanpyx/SpeakForge.git
cd SpeakForge
```

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key

# Agora WebRTC Configuration
NEXT_PUBLIC_AGORA_APP_ID=your-agora-app-id
NEXT_AGORA_APP_CERTIFICATE=your-agora-app-certificate
NEXT_PUBLIC_AGENT_UID=1000
```

### 4. Run Development Server
```bash
pnpm dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser (Google Chrome or Microsoft Edge recommended for Web Speech & WebRTC support).

### 5. Build for Production
```bash
pnpm build
pnpm start
```

---

## 🚀 Netlify Deployment

SpeakForge is pre-configured for instant deployment on Netlify using [`netlify.toml`](./netlify.toml):

1. Go to [Netlify](https://app.netlify.com/) and click **"Add new site"** → **"Import an existing project"**.
2. Connect your GitHub repository: **`SpeakForge`**.
3. Under **Site configuration > Environment variables**, add your Supabase and Agora keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_AGORA_APP_ID`
   - `NODE_VERSION`: `20`
4. Click **Deploy Site**!

**Live Production URL**: [**https://speakforge-ai.netlify.app/**](https://speakforge-ai.netlify.app/)

---

## 📈 Roadmap & What's Next

- [x] **v2.1**: Interactive Learning Resources & ATS Resume Templates.
- [x] **v2.2**: Theme persistence, Web Audio speaker chime, and profile metrics.
- [x] **v2.3**: Agora WebRTC low-latency audio integration & spectral telemetry.
- [x] **v2.4**: Global Community Leaderboards, Peer Portfolios, and Role-specific Question Scripts.
- [ ] **v3.0 (Upcoming)**: Multimodal Video Analysis (gaze estimation, posture tracking, micro-expression telemetry).
- [ ] **v3.1**: Collaborative Peer Mock Interviews (Candidate vs. Candidate peer evaluations).

---

## 📄 License

This project is licensed under the **MIT License**. Feel free to use and contribute.

---

<div align="center">

**Built with passion by the SpeakForge Team for Hackathon VisionX**  
*Empowering voices, building confidence, and landing dream careers.*

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://speakforge-ai.netlify.app/)

</div>
