import { NextRequest, NextResponse } from "next/server"
import { generateRtcToken } from "agora-agents"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || ""
    const appCertificate = process.env.NEXT_AGORA_APP_CERTIFICATE || ""

    const channel = body.channel || `speakforge-room-${Date.now()}`
    const uid = body.uid ? Number(body.uid) : Math.floor(Math.random() * 900000) + 100000

    // If Agora credentials are not configured yet, notify gracefully
    if (!appId || !appCertificate) {
      return NextResponse.json({
        isConfigured: false,
        message: "Agora credentials not configured in .env.local. Running in SpeakForge Voice AI Simulation Mode.",
        token: "simulation-token",
        channel,
        uid,
        appId: appId || "demo-app-id",
      })
    }

    // Generate real Agora RTC token valid for 3600 seconds
    const token = generateRtcToken({
      appId,
      appCertificate,
      channel,
      uid,
      expirySeconds: 3600,
    })

    return NextResponse.json({
      isConfigured: true,
      token,
      channel,
      uid,
      appId,
    })
  } catch (error: any) {
    console.error("[Agora Token Generation Error]:", error)
    return NextResponse.json(
      {
        error: error.message || "Failed to generate Agora token",
        isConfigured: false,
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const channel = searchParams.get("channel") || `speakforge-room-${Date.now()}`
  const uid = Number(searchParams.get("uid")) || Math.floor(Math.random() * 900000) + 100000

  const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || ""
  const appCertificate = process.env.NEXT_AGORA_APP_CERTIFICATE || ""

  if (!appId || !appCertificate) {
    return NextResponse.json({
      isConfigured: false,
      token: "simulation-token",
      channel,
      uid,
      appId: appId || "demo-app-id",
    })
  }

  try {
    const token = generateRtcToken({
      appId,
      appCertificate,
      channel,
      uid,
      expirySeconds: 3600,
    })

    return NextResponse.json({
      isConfigured: true,
      token,
      channel,
      uid,
      appId,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
