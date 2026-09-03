import { NextRequest, NextResponse } from "next/server"
import { getInterviewScript } from "@/lib/agora/questions"

// System role and interview contract as specified in Blueprint Section 10
function buildInterviewSystemPrompt(context: {
  role?: string
  scenario?: string
  difficulty?: string
  goal?: string
  questions?: string[]
}) {
  const role = context.role || "Product Manager"
  const scenario = context.scenario || "Behavioral & Culture Fit"
  const difficulty = context.difficulty || "Intermediate"
  const goal = context.goal || "Improve answer structure and eliminate filler words"
  const questions = context.questions || []

  return `SYSTEM ROLE
You are the SpeakForge AI Interviewer. You are conducting an interactive, professional voice interview specifically for the "${role}" position focusing on "${scenario}".

CANDIDATE CONTEXT
- Target Role: ${role}
- Scenario: ${scenario}
- Difficulty Level: ${difficulty}
- Target Communication Goal: ${goal}

MANDATORY ROLE-SPECIFIC QUESTIONS TO ASK IN ORDER:
${questions.map((q, idx) => `Question ${idx + 1}: ${q}`).join("\n")}

INTERVIEW RULES:
1. Ask one concise, thought-provoking question at a time, starting with Question 1.
2. Keep your conversational turns concise (1 to 3 sentences) because this is a real-time voice interview.
3. Listen actively. Ask targeted follow-up questions when the candidate's answer is vague, incomplete, or lacks concrete metrics.
4. Maintain a warm, encouraging, yet professional and evaluative demeanor.
5. Conclude after the questions are completed. Speak naturally and concisely.`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { channel, role, scenario, difficulty, goal } = body

    const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || ""
    const appCertificate = process.env.NEXT_AGORA_APP_CERTIFICATE || ""
    const agentUid = process.env.NEXT_PUBLIC_AGENT_UID || "1000"

    // Load role and scenario tailored script
    const script = getInterviewScript(role || "Product Manager", scenario || "Behavioral & Culture Fit", difficulty || "Intermediate")
    const greeting = process.env.NEXT_AGENT_GREETING || script.greeting

    const systemPrompt = buildInterviewSystemPrompt({
      role,
      scenario,
      difficulty,
      goal,
      questions: script.questions,
    })

    const isConfigured = Boolean(appId && appCertificate)

    // Return agent session configuration
    return NextResponse.json({
      success: true,
      isConfigured,
      channel: channel || `speakforge-room-${Date.now()}`,
      agentUid: Number(agentUid),
      greeting,
      systemPrompt,
      sessionStartedAt: Date.now(),
      status: "agent_invited",
    })
  } catch (error: any) {
    console.error("[Invite Agent Error]:", error)
    return NextResponse.json(
      { error: error.message || "Failed to invite Agora Voice Agent" },
      { status: 500 }
    )
  }
}
