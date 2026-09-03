"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Mic,
  MicOff,
  Volume2,
  PlayCircle,
  PauseCircle,
  RotateCcw,
  Zap,
  TrendingUp,
  Clock,
  Target,
  Sparkles,
  Radio,
  Settings2,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Award,
  ChevronRight,
  MessageSquare,
  VolumeX,
  Key,
  ShieldCheck,
  RefreshCw,
  Sliders,
  SendHorizontal,
  Info,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AgoraVoiceSession } from "@/lib/agora/client"
import {
  AgentVoiceState,
  CommunicationMetrics,
  FeedbackReport,
  InterviewConfig,
  TranscriptTurn,
} from "@/lib/agora/types"
import {
  extractCandidateMetrics,
  generateFeedbackReport,
} from "@/lib/agora/analysis"
import { useUser } from "@/components/providers/supabase-provider"
import { saveUserSession } from "@/lib/sessions"

const roles = [
  "Software Engineer",
  "Product Manager",
  "Data Scientist",
  "System Architect",
  "Sales & Marketing Lead",
  "Leadership & Management",
]

const scenarios = [
  "Behavioral & Culture Fit",
  "Technical Architecture & Design",
  "Problem Solving & Situational",
  "Executive Presentation & Pitch",
]

export default function VoiceTrainingPage() {
  const { user } = useUser()
  const [activeTab, setActiveTab] = useState<"interview" | "vocal">("interview")

  // Interview Configuration
  const [config, setConfig] = useState<InterviewConfig>({
    role: "Software Engineer",
    scenario: "Behavioral & Culture Fit",
    difficulty: "Intermediate",
    targetGoal: "Concise STAR structure without filler words",
  })

  // Session State
  const [voiceState, setVoiceState] = useState<AgentVoiceState>("idle")
  const [isMuted, setIsMuted] = useState(false)
  const [volumeLevel, setVolumeLevel] = useState(0)
  const [sessionDuration, setSessionDuration] = useState(0)
  const [channelName, setChannelName] = useState("")
  const [interimSpeech, setInterimSpeech] = useState("")

  // Live Transcripts & Metrics
  const [turns, setTurns] = useState<TranscriptTurn[]>([])
  const [liveMetrics, setLiveMetrics] = useState<CommunicationMetrics>({
    speakingRateWpm: 0,
    fillerWordCount: 0,
    fillerWordRate: 0,
    clarityScore: 75,
    confidenceScore: 70,
    pauseQuality: "optimal",
    totalDurationSeconds: 0,
    candidateSpeakingSeconds: 0,
    totalWords: 0,
    detectedFillers: [],
    hasEnoughData: false,
  })

  // Feedback Report
  const [feedbackReport, setFeedbackReport] = useState<FeedbackReport | null>(null)

  // Agora Credentials Modal State
  const [agoraAppId, setAgoraAppId] = useState(
    process.env.NEXT_PUBLIC_AGORA_APP_ID || ""
  )
  const [isAgoraConfigured, setIsAgoraConfigured] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Session ref
  const sessionRef = useRef<AgoraVoiceSession | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Check Agora configuration on mount
  useEffect(() => {
    fetch("/api/generate-agora-token", { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        setIsAgoraConfigured(Boolean(data.isConfigured))
      })
      .catch(() => {
        setIsAgoraConfigured(false)
      })
  }, [])

  // Session duration timer
  useEffect(() => {
    if (
      voiceState === "listening" ||
      voiceState === "speaking" ||
      voiceState === "thinking"
    ) {
      if (!timerRef.current) {
        timerRef.current = setInterval(() => {
          setSessionDuration((prev) => prev + 1)
        }, 1000)
      }
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [voiceState])

  // Update live metrics on turn additions
  useEffect(() => {
    if (turns.length > 0) {
      const updated = extractCandidateMetrics(turns, Math.max(sessionDuration, 1))
      setLiveMetrics(updated)
    }
  }, [turns, sessionDuration])

  // Start Voice Interview Session
  const handleStartSession = async () => {
    setFeedbackReport(null)
    setTurns([])
    setSessionDuration(0)
    setInterimSpeech("")
    setVoiceState("preparing")

    try {
      // 1. Get Agora Token
      const tokenRes = await fetch("/api/generate-agora-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: config.role, scenario: config.scenario }),
      })
      const tokenData = await tokenRes.json()
      setChannelName(tokenData.channel)

      // 2. Invite Agent & Get Greeting
      const agentRes = await fetch("/api/invite-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: tokenData.channel,
          role: config.role,
          scenario: config.scenario,
          difficulty: config.difficulty,
          goal: config.targetGoal,
        }),
      })
      const agentData = await agentRes.json()

      // 3. Initialize Agora Client Session
      const session = new AgoraVoiceSession({
        onStateChange: (state) => setVoiceState(state),
        onVolumeChange: (userVol) => setVolumeLevel(userVol),
        onTranscriptTurn: (turn) => {
          setTurns((prev) => [...prev, turn])
          setInterimSpeech("")
        },
        onInterimSpeech: (text) => {
          setInterimSpeech(text)
        },
        onError: (err) => {
          console.error("[Agora Session Error]:", err)
        },
      })

      sessionRef.current = session

      await session.startSession({
        channel: tokenData.channel,
        token: tokenData.token,
        uid: tokenData.uid,
        appId: tokenData.appId,
        greeting: agentData.greeting,
        role: config.role,
        scenario: config.scenario,
        difficulty: config.difficulty,
        isSimulated: !tokenData.isConfigured,
      })
    } catch (err) {
      console.error("Failed to start session:", err)
      setVoiceState("error")
    }
  }

  // Done Speaking / Manual Turn Commit
  const handleDoneSpeaking = () => {
    if (sessionRef.current) {
      sessionRef.current.commitCandidateTurn()
      setInterimSpeech("")
    }
  }

  // End Session & Generate Post-Interview Feedback Report
  const handleStopSession = async () => {
    if (sessionRef.current) {
      await sessionRef.current.stopSession()
      sessionRef.current = null
    }

    try {
      await fetch("/api/stop-conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: channelName }),
      })
    } catch {
      // Ignore API stop error
    }

    // Compute feedback report
    const finalMetrics = extractCandidateMetrics(turns, Math.max(sessionDuration, 1))
    const report = generateFeedbackReport(
      finalMetrics,
      turns,
      config.role,
      config.scenario
    )
    setFeedbackReport(report)

    // Automatically persist real session for this user
    if (user?.id) {
      saveUserSession({
        userId: user.id,
        title: `${config.role} Interview`,
        type: config.scenario,
        score: report.overallScore,
        durationSeconds: Math.max(sessionDuration, 1),
        wpm: finalMetrics.speakingRateWpm,
        fillerCount: finalMetrics.fillerWordCount,
      })
    }
  }

  // Toggle Mute
  const handleToggleMute = () => {
    const nextMute = !isMuted
    setIsMuted(nextMute)
    sessionRef.current?.setMute(nextMute)
  }

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const isSessionActive =
    voiceState === "listening" ||
    voiceState === "thinking" ||
    voiceState === "speaking" ||
    voiceState === "connecting" ||
    voiceState === "preparing"

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-6xl mx-auto"
    >
      {/* Header with Agora Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Voice Training & AI Interviewer
            </h1>
            <Badge
              variant="outline"
              className="gradient-primary text-primary-foreground border-0 gap-1.5 px-3 py-1 text-xs"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Powered by Agora
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Real-time conversational voice interview coach — evaluates cadence, structure, and communication mechanics.
          </p>
        </div>

        {/* Agora Credentials & Settings Modal */}
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-xl shrink-0 gap-2">
              <Settings2 className="w-4 h-4" />
              Agora Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                Agora Connection Settings
              </DialogTitle>
              <DialogDescription>
                SpeakForge connects to Agora&apos;s SD-RTN real-time voice infrastructure for sub-500ms conversational latency.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-3">
              <div className="p-3.5 rounded-xl bg-muted/60 border border-border text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">Agora Status:</span>
                  <Badge variant={isAgoraConfigured ? "default" : "secondary"}>
                    {isAgoraConfigured ? "Active (SD-RTN Live)" : "Hybrid Voice AI Simulation"}
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  {isAgoraConfigured
                    ? "Your Agora App ID & Certificate are loaded from .env.local."
                    : "Running with client-side Speech SDK. Add your Agora App ID & Certificate in .env.local to enable cloud RTC channels."}
                </p>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Agora App ID</Label>
                <Input
                  value={agoraAppId}
                  onChange={(e) => setAgoraAppId(e.target.value)}
                  placeholder="e.g. 970ca35de60c44645bbae8a..."
                />
              </div>

              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 text-xs space-y-1">
                <p className="font-medium text-foreground">Where to get free keys?</p>
                <p className="text-muted-foreground">
                  Sign up at <span className="text-primary font-mono">console.agora.io</span>, create a project, and copy your App ID & App Certificate into <code className="text-primary font-mono">.env.local</code>.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-4">
        <Button
          variant={activeTab === "interview" ? "default" : "ghost"}
          onClick={() => setActiveTab("interview")}
          className="rounded-xl gap-2 font-medium"
        >
          <MessageSquare className="w-4 h-4" />
          AI Interview Coach (Agora Voice Agent)
        </Button>
        <Button
          variant={activeTab === "vocal" ? "default" : "ghost"}
          onClick={() => setActiveTab("vocal")}
          className="rounded-xl gap-2 font-medium"
        >
          <Zap className="w-4 h-4" />
          Vocal Delivery Drills
        </Button>
      </div>

      {/* MAIN CONTENT: Active or Feedback Report */}
      {feedbackReport ? (
        /* POST-SESSION FEEDBACK SCORECARD (Blueprint Section 14) */
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Top Score Banner */}
          <Card className="border-primary bg-card overflow-hidden">
            <div className="p-6 sm:p-8 bg-gradient-to-r from-primary/10 via-background to-secondary/10 border-b border-border">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                  <Badge variant="outline" className="mb-2 border-primary text-primary">
                    Interview Evaluation Complete
                  </Badge>
                  <h2 className="text-2xl font-bold text-foreground">
                    Performance Scorecard
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Practiced: <strong className="text-foreground">{config.role}</strong> ({config.scenario})
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-background/80 backdrop-blur-md p-4 rounded-2xl border border-border shadow-sm">
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">
                      Overall Score
                    </p>
                    <p className="text-3xl font-extrabold text-foreground">
                      {feedbackReport.overallScore}
                      <span className="text-lg font-normal text-muted-foreground">/100</span>
                    </p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-primary-foreground font-black text-2xl shadow-lg">
                    {feedbackReport.grade}
                  </div>
                </div>
              </div>
            </div>

            <CardContent className="p-6 sm:p-8 space-y-6">
              {/* Evidence Notice if insufficient data */}
              {!feedbackReport.hasEnoughData && (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-sm flex items-start gap-3">
                  <Info className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Short Speech Sample Detected</p>
                    <p className="text-xs mt-0.5 opacity-90">
                      You spoke {feedbackReport.evidence.candidateWords} words in this session. To calculate your true speaking cadence (WPM) and complete rubric metrics, provide a 30–60 second answer with concrete examples.
                    </p>
                  </div>
                </div>
              )}

              {/* 4 Rubric Pillars (Blueprint Section 13) */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">
                  Rubric Breakdown
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Answer Quality (40%)</span>
                      <span className="font-bold text-foreground">
                        {feedbackReport.rubric.answerQuality}%
                      </span>
                    </div>
                    <Progress value={feedbackReport.rubric.answerQuality} className="h-2" />
                  </div>

                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Clarity & Structure (30%)</span>
                      <span className="font-bold text-foreground">
                        {feedbackReport.rubric.clarityStructure}%
                      </span>
                    </div>
                    <Progress value={feedbackReport.rubric.clarityStructure} className="h-2" />
                  </div>

                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery & Confidence (15%)</span>
                      <span className="font-bold text-foreground">
                        {feedbackReport.rubric.delivery}%
                      </span>
                    </div>
                    <Progress value={feedbackReport.rubric.delivery} className="h-2" />
                  </div>

                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Pace & Filler Control (15%)</span>
                      <span className="font-bold text-foreground">
                        {feedbackReport.rubric.paceFillerControl}%
                      </span>
                    </div>
                    <Progress value={feedbackReport.rubric.paceFillerControl} className="h-2" />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Strengths & Growth Areas */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Observed Strengths
                  </h4>
                  <ul className="space-y-2.5">
                    {feedbackReport.strengths.map((str, idx) => (
                      <li
                        key={idx}
                        className="text-sm p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-foreground flex items-start gap-2.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Growth Areas & Transcript Evidence
                  </h4>
                  <ul className="space-y-2.5">
                    {feedbackReport.growthAreas.map((area, idx) => (
                      <li
                        key={idx}
                        className="text-sm p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-foreground flex items-start gap-2.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended Action Drill */}
              <div className="p-5 rounded-2xl border border-primary/30 bg-primary/5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-primary" />
                    <h4 className="font-semibold text-foreground">
                      Targeted Practice Drill: {feedbackReport.recommendedDrill.title}
                    </h4>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {feedbackReport.recommendedDrill.duration}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {feedbackReport.recommendedDrill.description}
                </p>
                <div className="p-3 rounded-xl bg-background/80 border border-border text-xs font-medium text-foreground">
                  🎯 Technique: {feedbackReport.recommendedDrill.technique}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFeedbackReport(null)
                    setVoiceState("idle")
                  }}
                  className="rounded-xl"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Practice Again
                </Button>
                <Button
                  onClick={() => {
                    setFeedbackReport(null)
                    handleStartSession()
                  }}
                  className="rounded-xl gradient-primary text-primary-foreground"
                >
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Start New Interview
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        /* LIVE INTERACTIVE VOICE INTERVIEW ROOM */
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Visualizer & Live Session Card (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border overflow-hidden">
              <CardContent className="p-8 sm:p-12">
                <div className="flex flex-col items-center justify-center text-center">
                  {/* Status Indicator Pill */}
                  <div className="mb-8">
                    <div
                      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide border transition-all ${
                        voiceState === "speaking"
                          ? "bg-primary/10 text-primary border-primary/30"
                          : voiceState === "listening"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                          : voiceState === "thinking"
                          ? "bg-violet-500/10 text-violet-600 border-violet-500/30"
                          : voiceState === "connecting"
                          ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          voiceState === "speaking"
                            ? "bg-primary animate-ping"
                            : voiceState === "listening"
                            ? "bg-emerald-500 animate-pulse"
                            : voiceState === "thinking"
                            ? "bg-violet-500 animate-bounce"
                            : "bg-muted-foreground"
                        }`}
                      />
                      {voiceState === "speaking" && "AI Interviewer is speaking..."}
                      {voiceState === "listening" && "Listening to you... Speak clearly"}
                      {voiceState === "thinking" && "AI is analyzing response & structuring follow-up..."}
                      {voiceState === "connecting" && "Joining Agora RTC Channel..."}
                      {voiceState === "preparing" && "Preparing Voice Agent..."}
                      {voiceState === "idle" && "Agora Voice Agent Ready"}
                      {voiceState === "error" && "Audio Error — Check Microphone Permissions"}
                    </div>
                  </div>

                  {/* Circular Dynamic Pulse Visualizer */}
                  <div className="relative w-56 h-56 mb-8 flex items-center justify-center">
                    {/* Animated Ripple Rings when Active */}
                    {isSessionActive && (
                      <>
                        <div
                          className="absolute inset-0 rounded-full border border-primary/20 animate-ping opacity-30"
                          style={{
                            transform: `scale(${1 + volumeLevel / 150})`,
                            transition: "transform 0.1s ease-out",
                          }}
                        />
                        <div
                          className="absolute inset-4 rounded-full bg-primary/10 blur-xl animate-pulse"
                          style={{
                            transform: `scale(${1 + volumeLevel / 100})`,
                            transition: "transform 0.1s ease-out",
                          }}
                        />
                        <div
                          className="absolute inset-8 rounded-full border border-primary/30"
                          style={{
                            transform: `scale(${1 + volumeLevel / 120})`,
                            transition: "transform 0.1s ease-out",
                          }}
                        />
                      </>
                    )}

                    {/* Central Button / Microphone Avatar */}
                    <button
                      onClick={isSessionActive ? handleStopSession : handleStartSession}
                      className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all ${
                        isSessionActive
                          ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-destructive/30"
                          : "gradient-primary text-primary-foreground hover:scale-105 blue-glow"
                      }`}
                    >
                      {isSessionActive ? (
                        <>
                          <MicOff className="w-10 h-10 mb-1" />
                          <span className="text-xs font-semibold uppercase">End Call</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-10 h-10 mb-1" />
                          <span className="text-xs font-semibold uppercase">Start Agora Call</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Session Status & Timer */}
                  <div className="space-y-1 mb-6">
                    <p className="text-xl font-bold text-foreground">
                      {isSessionActive ? formatTimer(sessionDuration) : "Ready for Live Practice"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isSessionActive
                        ? `Role: ${config.role} • Level: ${config.difficulty}`
                        : "Click start to begin conversational voice interview with AI Coach"}
                    </p>
                  </div>

                  {/* Live Interim Speech Bubble (Shows what user is currently speaking) */}
                  {isSessionActive && interimSpeech && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full max-w-lg mb-6 p-4 rounded-2xl bg-primary/5 border border-primary/20 text-left space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-primary uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          Speaking Now
                        </span>
                        <span className="text-[10px] text-muted-foreground">Live recognition</span>
                      </div>
                      <p className="text-sm font-medium text-foreground italic">
                        &ldquo;{interimSpeech}&rdquo;
                      </p>
                    </motion.div>
                  )}

                  {/* In-Call Controls */}
                  {isSessionActive && (
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {/* Done Speaking Button (Lets user submit turn immediately without waiting) */}
                      {voiceState === "listening" && (
                        <Button
                          variant="default"
                          size="lg"
                          onClick={handleDoneSpeaking}
                          className="rounded-xl gap-2 gradient-primary text-primary-foreground shadow-md"
                        >
                          <SendHorizontal className="w-4 h-4" />
                          Done Speaking
                        </Button>
                      )}

                      <Button
                        variant={isMuted ? "destructive" : "outline"}
                        size="lg"
                        onClick={handleToggleMute}
                        className="rounded-xl gap-2"
                      >
                        {isMuted ? (
                          <>
                            <VolumeX className="w-4 h-4" />
                            Unmute Mic
                          </>
                        ) : (
                          <>
                            <Mic className="w-4 h-4" />
                            Mute Mic
                          </>
                        )}
                      </Button>

                      <Button
                        variant="outline"
                        size="lg"
                        onClick={handleStopSession}
                        className="rounded-xl gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Finish & Analyze
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Live Telemetry Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="border-border">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Cadence</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {liveMetrics.hasEnoughData ? (
                      <>
                        {liveMetrics.speakingRateWpm}{" "}
                        <span className="text-xs font-normal text-muted-foreground">WPM</span>
                      </>
                    ) : (
                      <span className="text-sm font-medium text-muted-foreground">Calibrating...</span>
                    )}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {liveMetrics.hasEnoughData
                      ? liveMetrics.speakingRateWpm >= 125 && liveMetrics.speakingRateWpm <= 155
                        ? "Optimal range"
                        : "Target: 130-150"
                      : "Speak 12+ words"}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Filler Words</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {liveMetrics.fillerWordCount}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Rate: {liveMetrics.fillerWordRate}%
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Clarity Index</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {liveMetrics.clarityScore}%
                  </p>
                  <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
                    {liveMetrics.clarityScore >= 80 ? "High clarity" : "Moderate clarity"}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {formatTimer(sessionDuration)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {turns.length} turns recorded
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar Panel: Config + Live Transcript (1 col) */}
          <div className="space-y-6">
            {/* Interview Context Configuration */}
            {!isSessionActive && (
              <Card className="border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-primary" />
                    Interview Configuration
                  </CardTitle>
                  <CardDescription>
                    Context injected directly into the Agora Voice Agent
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Target Role</Label>
                    <Select
                      value={config.role}
                      onValueChange={(val) =>
                        setConfig((prev) => ({ ...prev, role: val as any }))
                      }
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Interview Scenario</Label>
                    <Select
                      value={config.scenario}
                      onValueChange={(val) =>
                        setConfig((prev) => ({ ...prev, scenario: val as any }))
                      }
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {scenarios.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Difficulty</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["Beginner", "Intermediate", "Advanced"] as const).map((diff) => (
                        <button
                          key={diff}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, difficulty: diff }))
                          }
                          className={`py-2 text-xs font-medium rounded-xl border transition-all ${
                            config.difficulty === diff
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border text-muted-foreground hover:border-border/80"
                          }`}
                        >
                          {diff}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Live Transcript Stream */}
            <Card className="border-border flex flex-col h-[400px]">
              <CardHeader className="pb-3 border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    Live Transcript
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {turns.length} Turns
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 flex-1 overflow-y-auto space-y-3 text-sm">
                {turns.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-6">
                    <Radio className="w-8 h-8 mb-2 opacity-40 animate-pulse" />
                    <p className="text-xs font-medium">No dialogue yet</p>
                    <p className="text-[11px] text-muted-foreground/80 mt-1">
                      Start the call to see real-time questions and your transcribed responses.
                    </p>
                  </div>
                ) : (
                  turns.map((turn) => (
                    <div
                      key={turn.id}
                      className={`p-3 rounded-2xl text-xs space-y-1 ${
                        turn.speaker === "interviewer"
                          ? "bg-primary/10 border border-primary/20 text-foreground ml-2"
                          : "bg-muted border border-border text-foreground mr-2"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                        <span>
                          {turn.speaker === "interviewer" ? "🤖 AI Interviewer" : "👤 You (Candidate)"}
                        </span>
                        <span>
                          {new Date(turn.timestamp).toLocaleTimeString([], {
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="leading-relaxed">{turn.text}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Vocal Delivery Practice Exercises */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Vocal Delivery & Speech Mechanics Exercises
          </CardTitle>
          <CardDescription>
            Targeted vocal exercises to calibrate pace, projection, and articulation before your interview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Pace Calibration",
                description: "Practice speaking a 60-second summary at exactly 140 WPM.",
                duration: "3 min",
                difficulty: "Beginner",
              },
              {
                title: "Filler Word Freeze",
                description: "Deliver a 2-minute project overview without using 'like', 'um', or 'actually'.",
                duration: "4 min",
                difficulty: "Intermediate",
              },
              {
                title: "STAR Architecture",
                description: "Frame complex architectural trade-offs using structured Situation-Action-Result.",
                duration: "5 min",
                difficulty: "Advanced",
              },
              {
                title: "Executive Breath Control",
                description: "Diaphragmatic breathing drills to eliminate vocal tremors and maintain steady tone.",
                duration: "3 min",
                difficulty: "Beginner",
              },
            ].map((drill) => (
              <div
                key={drill.title}
                className="p-4 rounded-xl border border-border hover:border-primary/40 hover:shadow-sm transition-all group"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                    {drill.title}
                  </h4>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">
                    {drill.difficulty}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                  {drill.description}
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  {drill.duration}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
