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
  onInterimSpeech?: (interimText: string) => void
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
  private isAgentSpeaking = false

  // Turn management state
  private candidateTurnText = ""
  private turnStartTime = 0
  private silenceTimer: NodeJS.Timeout | null = null
  private currentQuestionNumber = 0
  private role = "Software Engineer"
  private scenario = "Behavioral & Culture Fit"

  constructor(callbacks: AgoraSessionCallbacks) {
    this.callbacks = callbacks
  }

  async startSession({
    channel,
    token,
    uid,
    appId,
    greeting,
    role = "Software Engineer",
    scenario = "Behavioral & Culture Fit",
    isSimulated = false,
  }: {
    channel: string
    token: string
    uid: number
    appId: string
    greeting: string
    role?: string
    scenario?: string
    isSimulated?: boolean
  }) {
    this.role = role
    this.scenario = scenario
    this.currentQuestionNumber = 0
    this.candidateTurnText = ""
    this.callbacks.onStateChange("preparing")

    try {
      if (typeof window === "undefined") return

      // Initialize Speech Synthesis for AI voice
      if ("speechSynthesis" in window) {
        this.synth = window.speechSynthesis
        this.synth.cancel() // Clear any residual speech
      }

      // Initialize candidate speech recognition
      this.initSpeechRecognition()

      if (!isSimulated && appId && appId !== "demo-app-id" && token !== "simulation-token") {
        // Real Agora WebRTC Audio Pipeline
        const AgoraRTC = (await import("agora-rtc-sdk-ng")).default
        AgoraRTC.setLogLevel(3)

        this.rtcClient = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" })

        // Subscribe to remote agent audio stream
        this.rtcClient.on("user-published", async (user: IAgoraRTCRemoteUser, mediaType: string) => {
          if (mediaType === "audio") {
            await this.rtcClient?.subscribe(user, mediaType)
            const remoteAudioTrack = user.audioTrack as IRemoteAudioTrack
            remoteAudioTrack.play()
            this.isAgentSpeaking = true
            this.callbacks.onStateChange("speaking")
          }
        })

        this.rtcClient.on("user-unpublished", (user, mediaType) => {
          if (mediaType === "audio") {
            this.isAgentSpeaking = false
            this.callbacks.onStateChange("listening")
          }
        })

        this.callbacks.onStateChange("connecting")
        await this.rtcClient.join(appId, channel, token, uid)

        // Capture local microphone with echo cancellation and noise suppression
        this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
          AEC: true,
          ANS: true,
          AGC: true,
        })

        await this.rtcClient.publish([this.localAudioTrack])
        this.isJoined = true
      } else {
        // Simulation mode
        this.callbacks.onStateChange("connecting")
        await new Promise((resolve) => setTimeout(resolve, 600))
        this.isJoined = true
      }

      // Audio Level Analyzer for visualizer
      await this.setupAudioAnalyser()

      // Start recognition listening
      this.startRecognition()

      // Initial AI greeting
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

    if (!SpeechRecognition) {
      this.callbacks.onError("Speech recognition not supported in this browser. Use Chrome or Edge.")
      return
    }

    const recog = new SpeechRecognition()
    recog.continuous = true
    recog.interimResults = true
    recog.lang = "en-US"

    recog.onresult = (event: any) => {
      // CRITICAL: Ignore any input while AI agent is speaking (prevents self-echo)
      if (this.isAgentSpeaking) {
        return
      }

      let interim = ""
      let newFinal = ""

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          newFinal += transcript + " "
        } else {
          interim += transcript
        }
      }

      if (!this.turnStartTime && (newFinal || interim)) {
        this.turnStartTime = Date.now()
        this.callbacks.onStateChange("listening")
      }

      if (newFinal) {
        this.candidateTurnText = (this.candidateTurnText + " " + newFinal).trim()
      }

      // Show live live interim transcription
      const liveDisplay = (this.candidateTurnText + " " + interim).trim()
      if (this.callbacks.onInterimSpeech) {
        this.callbacks.onInterimSpeech(liveDisplay)
      }

      // Clear previous silence debounce
      if (this.silenceTimer) {
        clearTimeout(this.silenceTimer)
        this.silenceTimer = null
      }

      // If user spoke words, set a 2.5-second silence debounce before auto-committing the turn
      if (this.candidateTurnText.trim().length > 0) {
        this.silenceTimer = setTimeout(() => {
          this.commitCandidateTurn()
        }, 2500)
      }
    }

    recog.onerror = (e: any) => {
      if (e.error !== "no-speech" && e.error !== "aborted") {
        console.warn("[Speech Recognition Event]:", e.error)
      }
    }

    recog.onend = () => {
      // Auto-restart recognition if session is active and not stopped
      if (this.isJoined && !this.isAgentSpeaking) {
        this.startRecognition()
      }
    }

    this.recognition = recog
  }

  private startRecognition() {
    if (this.recognition) {
      try {
        this.recognition.start()
      } catch {
        // Already active
      }
    }
  }

  private stopRecognition() {
    if (this.recognition) {
      try {
        this.recognition.stop()
      } catch {
        // ignore
      }
    }
  }

  /**
   * Manually or automatically commit the candidate's speech turn
   */
  commitCandidateTurn() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer)
      this.silenceTimer = null
    }

    const trimmed = this.candidateTurnText.trim()
    if (!trimmed || this.isAgentSpeaking) return

    const durationSeconds = this.turnStartTime
      ? Math.max(Math.round((Date.now() - this.turnStartTime) / 1000), 1)
      : 3

    // Emit finalized candidate turn
    const turn: TranscriptTurn = {
      id: `cand-${Date.now()}`,
      speaker: "candidate",
      text: trimmed,
      timestamp: Date.now(),
      durationSeconds,
    }

    this.callbacks.onTranscriptTurn(turn)
    if (this.callbacks.onInterimSpeech) {
      this.callbacks.onInterimSpeech("")
    }

    // Reset turn buffers
    this.candidateTurnText = ""
    this.turnStartTime = 0

    // Switch to thinking state
    this.callbacks.onStateChange("thinking")

    // Pause recognition while AI prepares & speaks
    this.stopRecognition()

    // Trigger AI follow-up response
    setTimeout(() => {
      this.generateAdaptiveFollowUp(trimmed)
    }, 900)
  }

  private speakAgentTurn(text: string) {
    const turn: TranscriptTurn = {
      id: `agent-${Date.now()}`,
      speaker: "interviewer",
      text,
      timestamp: Date.now(),
    }

    this.callbacks.onTranscriptTurn(turn)
    this.isAgentSpeaking = true
    this.callbacks.onStateChange("speaking")

    // Stop mic recognition from hearing the agent voice
    this.stopRecognition()

    if (this.synth) {
      this.synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.05
      utterance.pitch = 1.0

      // Pick natural English voice
      const voices = this.synth.getVoices()
      const naturalVoice =
        voices.find(
          (v) =>
            (v.name.includes("Google") ||
              v.name.includes("Natural") ||
              v.name.includes("Samantha") ||
              v.name.includes("Daniel")) &&
            v.lang.startsWith("en")
        ) || voices.find((v) => v.lang.startsWith("en"))

      if (naturalVoice) utterance.voice = naturalVoice

      const handleSpeechDone = () => {
        // Decay buffer so room reverb is not captured
        setTimeout(() => {
          this.isAgentSpeaking = false
          this.callbacks.onStateChange("listening")
          this.startRecognition()
        }, 500)
      }

      utterance.onend = handleSpeechDone
      utterance.onerror = handleSpeechDone

      this.synth.speak(utterance)
    } else {
      setTimeout(() => {
        this.isAgentSpeaking = false
        this.callbacks.onStateChange("listening")
        this.startRecognition()
      }, 4000)
    }
  }

  private generateAdaptiveFollowUp(candidateAnswer: string) {
    this.currentQuestionNumber++
    const lower = candidateAnswer.toLowerCase()

    let question = ""

    if (this.currentQuestionNumber === 1) {
      if (lower.includes("software") || lower.includes("code") || lower.includes("developer") || lower.includes("engineer")) {
        question = "Thanks for that background. Can you describe the most complex technical challenge you faced recently, and how you broke it down?"
      } else if (lower.includes("product") || lower.includes("user") || lower.includes("customer")) {
        question = "That's great. Tell me about a time you had to prioritize competing stakeholder requests when building a product roadmap."
      } else {
        question = "Thank you for the overview. Could you walk me through a significant project you led, focusing on the specific actions you took?"
      }
    } else if (this.currentQuestionNumber === 2) {
      if (lower.includes("trade-off") || lower.includes("decision") || lower.includes("scale") || lower.includes("bug")) {
        question = "Interesting. What were the key architectural trade-offs in that approach, and how did you measure whether the solution succeeded?"
      } else if (lower.includes("team") || lower.includes("colleague") || lower.includes("manager")) {
        question = "How did you handle differing opinions within the team during that phase, and how did you reach consensus?"
      } else {
        question = "Looking back, if you had to do that project over again today, what is the single biggest architectural or strategy change you would make?"
      }
    } else if (this.currentQuestionNumber === 3) {
      question = "That's very clear. Now, tell me about a time when a project or feature didn't go as planned. What went wrong and what did you learn?"
    } else {
      question = "Excellent answers throughout our session. To wrap up, what communication or leadership habit are you currently working on improving?"
    }

    this.speakAgentTurn(question)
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

        // Only emit volume when candidate is active (not while AI is talking)
        const userVol = this.isAgentSpeaking ? 0 : normalizedVolume
        const agentVol = this.isAgentSpeaking ? Math.min(normalizedVolume * 2, 90) : 0

        this.callbacks.onVolumeChange(userVol, agentVol)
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
    this.isAgentSpeaking = false
    this.callbacks.onStateChange("ending")

    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer)
      this.silenceTimer = null
    }

    if (this.synth) {
      this.synth.cancel()
    }

    this.stopRecognition()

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
