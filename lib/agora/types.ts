export type AgentVoiceState =
  | "idle"
  | "preparing"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "ending"
  | "completed"
  | "error"

export type InterviewRole =
  | "Software Engineer"
  | "Product Manager"
  | "Data Scientist"
  | "System Architect"
  | "Sales & Marketing Lead"
  | "Leadership & Management"

export type InterviewScenario =
  | "Behavioral & Culture Fit"
  | "Technical Architecture & Design"
  | "Problem Solving & Situational"
  | "Executive Presentation & Pitch"

export type InterviewDifficulty = "Beginner" | "Intermediate" | "Advanced"

export interface InterviewConfig {
  role: InterviewRole
  scenario: InterviewScenario
  difficulty: InterviewDifficulty
  targetGoal: string
  maxQuestions?: number
}

export interface TranscriptTurn {
  id: string
  speaker: "candidate" | "interviewer"
  text: string
  timestamp: number
  durationSeconds?: number
  fillerCount?: number
  wpm?: number
  detectedFillersInTurn?: string[]
}

export interface CommunicationMetrics {
  speakingRateWpm: number
  fillerWordCount: number
  fillerWordRate: number // fillers per 100 words
  clarityScore: number // 0-100
  confidenceScore: number // 0-100
  pauseQuality: "smooth" | "optimal" | "frequent pauses" | "long silences"
  totalDurationSeconds: number
  candidateSpeakingSeconds: number
  totalWords: number
  detectedFillers: { word: string; count: number }[]
  hasEnoughData: boolean
}

export interface FeedbackReport {
  overallScore: number
  grade: "A+" | "A" | "B+" | "B" | "C+" | "Needs Practice"
  hasEnoughData: boolean
  rubric: {
    answerQuality: number // 40%
    clarityStructure: number // 30%
    delivery: number // 15%
    paceFillerControl: number // 15%
  }
  strengths: string[]
  growthAreas: string[]
  evidence: {
    fastestPaceWpm: number
    averagePaceWpm: number
    totalFillers: number
    fillerSummary: string
    candidateWords: number
    speakingDurationSecs: number
  }
  nextSessionGoal: string
  recommendedDrill: {
    title: string
    description: string
    technique: string
    duration: string
  }
}
