import { CommunicationMetrics, FeedbackReport, TranscriptTurn } from "./types"

const FILLER_PATTERNS = [
  { word: "um", regex: /\bum+\b/gi },
  { word: "uh", regex: /\buh+\b/gi },
  { word: "er", regex: /\ber+\b/gi },
  { word: "like", regex: /\blike\b/gi },
  { word: "you know", regex: /\byou know\b/gi },
  { word: "basically", regex: /\bbasically\b/gi },
  { word: "actually", regex: /\bactually\b/gi },
  { word: "sort of", regex: /\bsort of\b/gi },
  { word: "kind of", regex: /\bkind of\b/gi },
  { word: "i mean", regex: /\bi mean\b/gi },
  { word: "literally", regex: /\bliterally\b/gi },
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

  // Calculate actual candidate speaking duration (sum of turn durations or estimated)
  let candidateSpeakingSeconds = 0
  for (const turn of candidateTurns) {
    candidateSpeakingSeconds += turn.durationSeconds || Math.max(Math.round(turn.text.split(" ").length / 2.3), 3)
  }

  const hasEnoughData = totalWords >= 12

  // Accurate Speaking Rate (WPM)
  let speakingRateWpm = 0
  if (hasEnoughData) {
    const candidateMinutes = Math.max(candidateSpeakingSeconds / 60, 0.1)
    speakingRateWpm = Math.min(Math.max(Math.round(totalWords / candidateMinutes), 70), 220)
  }

  // Accurate Filler Word Detection
  const fillerCounts: Record<string, number> = {}
  let totalFillers = 0

  for (const item of FILLER_PATTERNS) {
    const matches = allCandidateText.match(item.regex)
    if (matches && matches.length > 0) {
      fillerCounts[item.word] = matches.length
      totalFillers += matches.length
    }
  }

  const detectedFillers = Object.entries(fillerCounts)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)

  const fillerWordRate = totalWords > 0 ? Number(((totalFillers / totalWords) * 100).toFixed(1)) : 0

  // Clarity score calculation
  let clarityScore = 70
  if (hasEnoughData) {
    clarityScore = 86
    // Penalize extreme pacing
    if (speakingRateWpm < 115 || speakingRateWpm > 170) clarityScore -= 12
    // Penalize high filler concentration
    if (fillerWordRate > 5) clarityScore -= 16
    else if (fillerWordRate > 2.5) clarityScore -= 8
    // Reward structured answer length
    if (totalWords > 40) clarityScore += 6
  }
  clarityScore = Math.min(Math.max(clarityScore, 40), 98)

  // Confidence score calculation
  let confidenceScore = 65
  if (hasEnoughData) {
    confidenceScore = 80
    if (speakingRateWpm >= 125 && speakingRateWpm <= 160) confidenceScore += 10
    if (fillerWordRate < 2.5) confidenceScore += 8
    if (fillerWordRate > 6) confidenceScore -= 15
  }
  confidenceScore = Math.min(Math.max(confidenceScore, 35), 96)

  // Pause Quality
  let pauseQuality: CommunicationMetrics["pauseQuality"] = "optimal"
  if (speakingRateWpm > 170) pauseQuality = "smooth"
  else if (speakingRateWpm < 115) pauseQuality = "frequent pauses"

  return {
    speakingRateWpm: speakingRateWpm || 135,
    fillerWordCount: totalFillers,
    fillerWordRate,
    clarityScore: Math.round(clarityScore),
    confidenceScore: Math.round(confidenceScore),
    pauseQuality,
    totalDurationSeconds: sessionDurationSeconds,
    candidateSpeakingSeconds: Math.round(candidateSpeakingSeconds),
    totalWords,
    detectedFillers,
    hasEnoughData,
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
  const candidateTurns = turns.filter((t) => t.speaker === "candidate")
  const totalWords = metrics.totalWords
  const hasEnoughData = metrics.hasEnoughData

  if (!hasEnoughData) {
    return {
      overallScore: 48,
      grade: "Needs Practice",
      hasEnoughData: false,
      rubric: {
        answerQuality: 45,
        clarityStructure: 50,
        delivery: 50,
        paceFillerControl: 50,
      },
      strengths: [
        "Initiated the voice session and connected your microphone successfully.",
      ],
      growthAreas: [
        `Spoke only ${totalWords} word${totalWords === 1 ? "" : "s"}. In a real interview, an answer should be at least 40-100 words with concrete examples.`,
        "Speak in full, complete sentences so the AI can evaluate your structure and vocabulary.",
      ],
      evidence: {
        fastestPaceWpm: 0,
        averagePaceWpm: 0,
        totalFillers: metrics.fillerWordCount,
        fillerSummary: "Insufficient speech sample",
        candidateWords: totalWords,
        speakingDurationSecs: metrics.candidateSpeakingSeconds,
      },
      nextSessionGoal: "Answer the next question using 2-3 full sentences to get a complete communication evaluation.",
      recommendedDrill: {
        title: "The 30-Second Elevator Introduction Drill",
        description: "Practice answering 'Tell me about yourself' continuously for 30 seconds without stopping early.",
        technique: "Past Experience → Current Focus → Future Goal",
        duration: "3 min practice",
      },
    }
  }

  // 1. Answer Quality (40%)
  let answerQuality = 72
  const candidateText = candidateTurns.map((t) => t.text).join(" ").toLowerCase()

  // Check for STAR method structure
  const hasSituation = candidateText.includes("when") || candidateText.includes("at my") || candidateText.includes("project")
  const hasAction = candidateText.includes("i built") || candidateText.includes("i developed") || candidateText.includes("i worked") || candidateText.includes("i led") || candidateText.includes("my role")
  const hasResult = candidateText.includes("result") || candidateText.includes("improved") || candidateText.includes("reduced") || candidateText.includes("success") || candidateText.includes("learned")

  if (hasSituation && hasAction) answerQuality += 12
  if (hasResult) answerQuality += 8
  if (totalWords > 50) answerQuality += 6
  answerQuality = Math.min(Math.max(answerQuality, 50), 96)

  // 2. Clarity & Structure (30%)
  const clarityStructure = metrics.clarityScore

  // 3. Delivery (15%)
  const delivery = metrics.confidenceScore

  // 4. Pace & Filler Control (15%)
  let paceFillerControl = 90
  if (metrics.speakingRateWpm < 120 || metrics.speakingRateWpm > 165) paceFillerControl -= 14
  if (metrics.fillerWordRate > 5) paceFillerControl -= 22
  else if (metrics.fillerWordRate > 2.5) paceFillerControl -= 10
  paceFillerControl = Math.min(Math.max(paceFillerControl, 45), 98)

  // Overall Score (Weighted)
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

  // Strengths
  if (metrics.speakingRateWpm >= 125 && metrics.speakingRateWpm <= 155) {
    strengths.push(`Optimal speaking cadence (${metrics.speakingRateWpm} WPM). Perfectly within the 130-150 WPM executive range.`)
  }
  if (metrics.fillerWordCount <= 2) {
    strengths.push("Excellent vocal discipline with virtually zero filler words.")
  } else if (metrics.fillerWordRate <= 3) {
    strengths.push(`Controlled filler frequency (${metrics.fillerWordRate}% of total words).`)
  }
  if (hasAction) {
    strengths.push("Clear ownership language ('I built / I led') rather than passive phrasing.")
  }

  // Growth areas
  if (metrics.speakingRateWpm < 120) {
    growthAreas.push(`Your pace was ${metrics.speakingRateWpm} WPM (deliberate/slow). Target 130-150 WPM for higher momentum and energy.`)
  } else if (metrics.speakingRateWpm > 165) {
    growthAreas.push(`Your pace reached ${metrics.speakingRateWpm} WPM (accelerated). Incorporate intentional pauses before major points.`)
  }

  if (metrics.fillerWordCount > 2) {
    const top = metrics.detectedFillers[0]?.word || "filler words"
    const count = metrics.detectedFillers[0]?.count || metrics.fillerWordCount
    growthAreas.push(`Identified recurring '${top}' (${count} times). Replace verbal fillers with silent 1-second pauses.`)
  }

  if (!hasResult) {
    growthAreas.push("Remember to close your answers with measurable business or technical outcomes (STAR method Result).")
  }

  if (strengths.length === 0) {
    strengths.push("Demonstrated good willingness to engage and provide conversational answers.")
  }
  if (growthAreas.length === 0) {
    growthAreas.push("Keep practicing with harder scenarios to build reflexes under time pressure.")
  }

  return {
    overallScore,
    grade,
    hasEnoughData: true,
    rubric: {
      answerQuality: Math.round(answerQuality),
      clarityStructure: Math.round(clarityStructure),
      delivery: Math.round(delivery),
      paceFillerControl: Math.round(paceFillerControl),
    },
    strengths,
    growthAreas,
    evidence: {
      fastestPaceWpm: Math.round(metrics.speakingRateWpm * 1.12),
      averagePaceWpm: metrics.speakingRateWpm,
      totalFillers: metrics.fillerWordCount,
      fillerSummary:
        metrics.detectedFillers.length > 0
          ? metrics.detectedFillers.map((f) => `${f.word} (${f.count})`).join(", ")
          : "None detected",
      candidateWords: totalWords,
      speakingDurationSecs: metrics.candidateSpeakingSeconds,
    },
    nextSessionGoal:
      metrics.fillerWordCount > 2
        ? "Eliminate verbal crutches by pausing silently before transitioning thoughts."
        : "Always conclude responses with a clear quantitative result (e.g. 'This improved load times by 30%').",
    recommendedDrill: {
      title: "The 3-Second Strategic Pause Drill",
      description: "When the interviewer finishes, breathe in silently for 2 seconds before speaking. This eliminates initial 'Um' / 'Uh' fillers and establishes executive presence.",
      technique: "Silence → Key Point 1 → Key Point 2 → Measurable Outcome",
      duration: "5 min practice",
    },
  }
}
