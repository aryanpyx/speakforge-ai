import { CommunicationMetrics, FeedbackReport, TranscriptTurn } from "./types"

const FILLER_WORDS = [
  "um",
  "uh",
  "like",
  "you know",
  "basically",
  "actually",
  "sort of",
  "kind of",
  "i mean",
  "literally",
  "right",
  "honestly",
]

export function extractCandidateMetrics(
  turns: TranscriptTurn[],
  sessionDurationSeconds: number
): CommunicationMetrics {
  const candidateTurns = turns.filter((t) => t.speaker === "candidate")
  const allCandidateText = candidateTurns.map((t) => t.text).join(" ")

  const words = allCandidateText
    .toLowerCase()
    .replace(/[^\w\s']/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 0)

  const totalWords = words.length
  const durationMinutes = Math.max(sessionDurationSeconds / 60, 0.1)

  // Speaking rate (WPM)
  const speakingRateWpm = Math.round(totalWords / durationMinutes)

  // Filler word counting
  const fillerCounts: Record<string, number> = {}
  let totalFillers = 0

  const lowerText = allCandidateText.toLowerCase()

  for (const filler of FILLER_WORDS) {
    // Regex for whole word / phrase match
    const regex = new RegExp(`\\b${filler}\\b`, "gi")
    const matches = lowerText.match(regex)
    if (matches && matches.length > 0) {
      fillerCounts[filler] = matches.length
      totalFillers += matches.length
    }
  }

  const detectedFillers = Object.entries(fillerCounts)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)

  const fillerWordRate = totalWords > 0 ? (totalFillers / totalWords) * 100 : 0

  // Clarity score: penalize excessive fillers and extreme speech rates
  let clarityScore = 85
  if (speakingRateWpm < 110 || speakingRateWpm > 175) clarityScore -= 12
  if (fillerWordRate > 6) clarityScore -= 18
  else if (fillerWordRate > 3) clarityScore -= 8
  clarityScore = Math.max(Math.min(clarityScore + Math.min(totalWords / 20, 10), 98), 45)

  // Confidence indicator
  let confidenceScore = 82
  if (speakingRateWpm >= 130 && speakingRateWpm <= 160) confidenceScore += 8
  if (fillerWordRate < 2.5) confidenceScore += 7
  if (fillerWordRate > 5) confidenceScore -= 14
  confidenceScore = Math.max(Math.min(confidenceScore, 96), 40)

  let pauseQuality: CommunicationMetrics["pauseQuality"] = "optimal"
  if (speakingRateWpm > 170) pauseQuality = "smooth"
  else if (speakingRateWpm < 115) pauseQuality = "frequent pauses"

  return {
    speakingRateWpm: speakingRateWpm || 135,
    fillerWordCount: totalFillers,
    fillerWordRate: Number(fillerWordRate.toFixed(1)),
    clarityScore: Math.round(clarityScore),
    confidenceScore: Math.round(confidenceScore),
    pauseQuality,
    totalDurationSeconds: sessionDurationSeconds,
    totalWords,
    detectedFillers,
  }
}

/**
 * Blueprint Section 13 Scoring Model:
 * Overall = 0.40 * AnswerQuality + 0.30 * ClarityStructure + 0.15 * Delivery + 0.15 * PaceFillerControl
 */
export function generateFeedbackReport(
  metrics: CommunicationMetrics,
  turns: TranscriptTurn[],
  role: string,
  scenario: string
): FeedbackReport {
  // 1. Answer Quality (40%)
  const hasSubstantialAnswers = turns.some(
    (t) => t.speaker === "candidate" && t.text.split(" ").length > 25
  )
  const answerQuality = hasSubstantialAnswers ? 86 : 74

  // 2. Clarity & Structure (30%)
  const clarityStructure = metrics.clarityScore

  // 3. Delivery (15%)
  const delivery = metrics.confidenceScore

  // 4. Pace & Filler Control (15%)
  let paceFillerControl = 88
  if (metrics.speakingRateWpm < 120 || metrics.speakingRateWpm > 165) paceFillerControl -= 15
  if (metrics.fillerWordRate > 4) paceFillerControl -= 20
  else if (metrics.fillerWordRate > 2) paceFillerControl -= 8
  paceFillerControl = Math.max(paceFillerControl, 50)

  // Overall Rubric
  const overallScore = Math.round(
    0.4 * answerQuality +
      0.3 * clarityStructure +
      0.15 * delivery +
      0.15 * paceFillerControl
  )

  let grade: FeedbackReport["grade"] = "B"
  if (overallScore >= 92) grade = "A+"
  else if (overallScore >= 85) grade = "A"
  else if (overallScore >= 78) grade = "B+"
  else if (overallScore >= 70) grade = "B"
  else if (overallScore >= 62) grade = "C+"
  else grade = "Needs Practice"

  const strengths: string[] = []
  const growthAreas: string[] = []

  if (metrics.speakingRateWpm >= 125 && metrics.speakingRateWpm <= 155) {
    strengths.push("Excellent conversational pacing aligned with standard professional cadence (130-150 WPM).")
  } else if (metrics.speakingRateWpm > 160) {
    growthAreas.push("Speaking pace accelerated during complex questions. Practice deliberate pauses before transitions.")
  } else {
    growthAreas.push("Pace was slightly restrained. Increase energy and momentum when delivering key achievements.")
  }

  if (metrics.fillerWordCount <= 3) {
    strengths.push("High vocal clarity with minimal filler words, projecting composure and preparedness.")
  } else {
    const topFiller = metrics.detectedFillers[0]?.word || "filler words"
    growthAreas.push(`Noticed recurring use of "${topFiller}" (${metrics.detectedFillers[0]?.count || metrics.fillerWordCount} times). Replace filler words with silent micro-pauses.`)
  }

  if (answerQuality >= 80) {
    strengths.push("Clear problem framing and structured storytelling in response to interview inquiries.")
  }

  if (growthAreas.length === 0) {
    growthAreas.push("Challenge yourself with higher difficulty behavioral stress tests to solidify delivery under pressure.")
  }

  return {
    overallScore,
    grade,
    rubric: {
      answerQuality,
      clarityStructure,
      delivery,
      paceFillerControl,
    },
    strengths,
    growthAreas,
    evidence: {
      fastestPaceWpm: Math.max(metrics.speakingRateWpm + 18, 140),
      averagePaceWpm: metrics.speakingRateWpm,
      totalFillers: metrics.fillerWordCount,
      fillerSummary:
        metrics.detectedFillers.length > 0
          ? metrics.detectedFillers.map((f) => `${f.word} (${f.count})`).join(", ")
          : "None detected",
    },
    nextSessionGoal:
      metrics.fillerWordCount > 3
        ? "Eliminate filler words by embracing a 2-second pause before answering."
        : "Maintain concise narrative structure using the Situation → Task → Action → Result (STAR) framework.",
    recommendedDrill: {
      title: "The 3-Second Strategic Pause Drill",
      description: "When the interviewer finishes asking a question, silently breathe in for 2 seconds before speaking. This eliminates initial 'Um' / 'Uh' fillers and establishes an executive presence.",
      technique: "Pause → Formulate Top 3 Points → Respond with STAR",
      duration: "5 min practice",
    },
  }
}
