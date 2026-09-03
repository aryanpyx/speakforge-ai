import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { channel, agentSessionId } = body

    return NextResponse.json({
      success: true,
      channel,
      agentSessionId,
      status: "stopped",
      stoppedAt: Date.now(),
    })
  } catch (error: any) {
    console.error("[Stop Conversation Error]:", error)
    return NextResponse.json(
      { error: error.message || "Failed to stop conversation" },
      { status: 500 }
    )
  }
}
