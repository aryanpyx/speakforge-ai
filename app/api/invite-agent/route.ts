import { NextRequest, NextResponse } from "next/server"

// System role and interview contract as specified in Blueprint Section 10
function buildInterviewSystemPrompt(context: {
  role?: string
  scenario?: string
  difficulty?: string
  goal?: string
}) {
  const role = context.role || "Software Engineer"
  const scenario = context.scenario || "Behavioral & Culture Fit"
  const difficulty = context.difficulty || "Intermediate"
  const goal = context.goal || "Improve answer structure and eliminate filler words"

  return `SYSTEM ROLE
You are the SpeakForge AI Interviewer. You are conducting an interactive, professional voice interview to assess and coach the candidate.

CANDIDATE CONTEXT
- Target Role: ${role}
- Scenario: ${scenario}
- Difficulty Level: ${difficulty}
- Target Communication Goal: ${goal}

INTERVIEW RULES:
1. Ask one concise, thought-provoking question at a time.
2. Keep your conversational turns concise (1 to 3 sentences) because this is a real-time voice interview.
3. Listen actively. Ask targeted follow-up questions when the candidate's answer is vague, incomplete, or lacks concrete examples.
4. Maintain a warm, encouraging, yet professional and evaluative demeanor.
5. End after 3-5 comprehensive questions or when the interview objectives are met.
6. Do not lecture or read long lists. Speak naturally and concisely.`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { channel, role, scenario, difficulty, goal } = body

    const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || ""
    const appCertificate = process.env.NEXT_AGORA_APP_CERTIFICATE || ""
    const agentUid = process.env.NEXT_PUBLIC_AGENT_UID || "1000"
    const greeting =
      process.env.NEXT_AGENT_GREETING ||
      `Hello! I'm your SpeakForge AI interviewer. Today we'll be practicing for the ${role || "Software Engineer"} position. When you're ready, please introduce yourself and tell me what excites you about this role.`

    const systemPrompt = buildInterviewSystemPrompt({
      role,
      scenario,
      difficulty,
      goal,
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
