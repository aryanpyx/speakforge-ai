"use client"

import type {
  IAgoraRTCClient,
  IMicrophoneAudioTrack,
  IRemoteAudioTrack,
  IAgoraRTCRemoteUser,
} from "agora-rtc-sdk-ng"
import { AgentVoiceState, TranscriptTurn } from "./types"

export interface AgoraSessionCallbacks {
  onStateChange: (state: AgentVoiceState) => void
  onVolumeChange: (userVolume: number, agentVolume: number) => void
  onTranscriptTurn: (turn: TranscriptTurn) => void
  onError: (error: string) => void
}

export class AgoraVoiceSession {
  private rtcClient: IAgoraRTCClient | null = null
  private localAudioTrack: IMicrophoneAudioTrack | null = null
  private callbacks: AgoraSessionCallbacks
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private animFrameId: number | null = null
  private isJoined = false
  private recognition: any = null
  private synth: SpeechSynthesis | null = null
  private currentAgentUtterance: SpeechSynthesisUtterance | null = null

  constructor(callbacks: AgoraSessionCallbacks) {
    this.callbacks = callbacks
  }

  async startSession({
    channel,
    token,
    uid,
    appId,
    greeting,
    isSimulated = false,
  }: {
    channel: string
    token: string
    uid: number
    appId: string
    greeting: string
    isSimulated?: boolean
  }) {
    this.callbacks.onStateChange("preparing")

    try {
      if (typeof window === "undefined") return

      // Initialize Web Speech Synthesis for agent speech
      if ("speechSynthesis" in window) {
        this.synth = window.speechSynthesis
      }

      // Initialize Web Speech Recognition for candidate speech transcription
      this.initSpeechRecognition()

      if (!isSimulated && appId && appId !== "demo-app-id" && token !== "simulation-token") {
        // Real Agora WebRTC Connection
        const AgoraRTC = (await import("agora-rtc-sdk-ng")).default
        AgoraRTC.setLogLevel(3) // Warnings and errors only

        this.rtcClient = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" })

        // Handle remote agent audio track
        this.rtcClient.on("user-published", async (user: IAgoraRTCRemoteUser, mediaType: string) => {
          if (mediaType === "audio") {
            await this.rtcClient?.subscribe(user, mediaType)
            const remoteAudioTrack = user.audioTrack as IRemoteAudioTrack
            remoteAudioTrack.play()
            this.callbacks.onStateChange("speaking")
          }
        })

        this.rtcClient.on("user-unpublished", (user, mediaType) => {
          if (mediaType === "audio") {
            this.callbacks.onStateChange("listening")
          }
        })

        this.callbacks.onStateChange("connecting")

        // Join Agora RTC Channel
        await this.rtcClient.join(appId, channel, token, uid)

        // Capture microphone audio track
        this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
          AEC: true, // Acoustic Echo Cancellation
          ANS: true, // Noise Suppression
          AGC: true, // Auto Gain Control
        })

        // Publish local mic track to Agora channel
        await this.rtcClient.publish([this.localAudioTrack])
        this.isJoined = true
      } else {
        // Simulation mode: get raw user media for local microphone visualizer
        this.callbacks.onStateChange("connecting")
        await new Promise((resolve) => setTimeout(resolve, 800))
        this.isJoined = true
      }

      // Setup audio analyzer for glowing visualizer
      await this.setupAudioAnalyser()

      // Start candidate speech recognition
      if (this.recognition) {
        try {
          this.recognition.start()
        } catch {
          // Recognition already started
        }
      }

      // Initial AI greeting turn
      this.callbacks.onStateChange("speaking")
      this.speakAgentTurn(greeting)
    } catch (err: any) {
      console.error("[Agora Start Session Error]:", err)
      this.callbacks.onError(err.message || "Failed to initialize audio stream")
      this.callbacks.onStateChange("error")
    }
  }

  private initSpeechRecognition() {
    if (typeof window === "undefined") return

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) return

    const recog = new SpeechRecognition()
    recog.continuous = true
    recog.interimResults = true
    recog.lang = "en-US"

    recog.onresult = (event: any) => {
      let finalTranscript = ""
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript
        }
      }

      if (finalTranscript.trim().length > 0) {
        this.callbacks.onStateChange("thinking")

        const turn: TranscriptTurn = {
          id: `cand-${Date.now()}`,
          speaker: "candidate",
          text: finalTranscript.trim(),
          timestamp: Date.now(),
        }
        this.callbacks.onTranscriptTurn(turn)

        // Trigger AI conversational follow-up
        setTimeout(() => {
          this.generateFollowUp(finalTranscript)
        }, 1200)
      }
    }

    recog.onerror = (e: any) => {
      if (e.error !== "no-speech") {
        console.warn("[Speech Recognition Note]:", e.error)
      }
    }

    recog.onend = () => {
      // Keep recognition running while active
      if (this.isJoined && this.recognition) {
        try {
          this.recognition.start()
        } catch {
          // already running
        }
      }
    }

    this.recognition = recog
  }

  private speakAgentTurn(text: string) {
    const turn: TranscriptTurn = {
      id: `agent-${Date.now()}`,
      speaker: "interviewer",
      text,
      timestamp: Date.now(),
    }
    this.callbacks.onTranscriptTurn(turn)
    this.callbacks.onStateChange("speaking")

    if (this.synth) {
      this.synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.0
      utterance.pitch = 1.0

      // Select an English voice if available
      const voices = this.synth.getVoices()
      const naturalVoice = voices.find(
        (v) => (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha")) && v.lang.startsWith("en")
      ) || voices.find((v) => v.lang.startsWith("en"))

      if (naturalVoice) utterance.voice = naturalVoice

      utterance.onend = () => {
        this.callbacks.onStateChange("listening")
      }

      utterance.onerror = () => {
        this.callbacks.onStateChange("listening")
      }

      this.currentAgentUtterance = utterance
      this.synth.speak(utterance)
    } else {
      setTimeout(() => {
        this.callbacks.onStateChange("listening")
      }, 3000)
    }
  }

  private generateFollowUp(candidateAnswer: string) {
    const lower = candidateAnswer.toLowerCase()

    let followUp = ""
    if (lower.includes("lead") || lower.includes("team") || lower.includes("conflict")) {
      followUp = "That's an insightful perspective on collaboration. Could you walk me through a specific time when you had to navigate a challenging disagreement with a colleague?"
    } else if (lower.includes("problem") || lower.includes("bug") || lower.includes("system") || lower.includes("scale")) {
      followUp = "Interesting technical decision. What trade-offs did you consider, and how did you validate the performance under real-world load?"
    } else if (lower.includes("experience") || lower.includes("project") || lower.includes("worked")) {
      followUp = "Thank you for sharing. If you were to rebuild that solution today with the benefit of hindsight, what key architectural choice would you make differently?"
    } else {
      followUp = "Great explanation. How do you measure the business impact of your work, and how do you ensure stakeholders stay aligned throughout the project?"
    }

    this.speakAgentTurn(followUp)
  }

  private async setupAudioAnalyser() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const source = this.audioContext.createMediaStreamSource(stream)
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 64
      source.connect(this.analyser)

      const bufferLength = this.analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)

      const updateVolume = () => {
        if (!this.analyser) return
        this.analyser.getByteFrequencyData(dataArray)

        let sum = 0
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i]
        }
        const avg = sum / bufferLength
        const normalizedVolume = Math.min(Math.round((avg / 128) * 100), 100)

        this.callbacks.onVolumeChange(normalizedVolume, 0)
        this.animFrameId = requestAnimationFrame(updateVolume)
      }

      updateVolume()
    } catch {
      // Audio level meter fallback
    }
  }

  setMute(mute: boolean) {
    if (this.localAudioTrack) {
      this.localAudioTrack.setEnabled(!mute)
    }
  }

  async stopSession() {
    this.isJoined = false
    this.callbacks.onStateChange("ending")

    if (this.synth) {
      this.synth.cancel()
    }

    if (this.recognition) {
      try {
        this.recognition.stop()
      } catch {
        // already stopped
      }
      this.recognition = null
    }

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }

    if (this.audioContext && this.audioContext.state !== "closed") {
      try {
        await this.audioContext.close()
      } catch {
        // ignore
      }
    }

    if (this.localAudioTrack) {
      this.localAudioTrack.stop()
      this.localAudioTrack.close()
      this.localAudioTrack = null
    }

    if (this.rtcClient) {
      try {
        await this.rtcClient.leave()
      } catch {
        // ignore
      }
      this.rtcClient = null
    }

    this.callbacks.onStateChange("completed")
  }
}
