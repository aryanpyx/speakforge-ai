"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { motion } from "framer-motion"
import {
  Bell,
  Shield,
  Palette,
  Mic,
  Globe,
  Moon,
  Sun,
  Monitor,
  Volume2,
  Check,
  Loader2,
  Play,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useUser } from "@/components/providers/supabase-provider"
import { TEMP_AUTH_DISABLED } from "@/lib/temp-auth"

type ThemeValue = "light" | "dark" | "system"

interface Notifications {
  email: boolean
  push: boolean
  sms: boolean
  weeklyReport: boolean
  sessionReminders: boolean
  achievements: boolean
}

interface Privacy {
  showProfile: boolean
  shareAnalytics: boolean
  dataCollection: boolean
}

interface AudioSettings {
  inputVolume: number[]
  outputVolume: number[]
  noiseCancellation: boolean
  autoGain: boolean
  language: string
}

const themeOptions: { value: ThemeValue; label: string; icon: React.ElementType }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

const defaultNotifications: Notifications = {
  email: true,
  push: true,
  sms: false,
  weeklyReport: true,
  sessionReminders: true,
  achievements: true,
}

const defaultPrivacy: Privacy = {
  showProfile: true,
  shareAnalytics: false,
  dataCollection: true,
}

const defaultAudio: AudioSettings = {
  inputVolume: [80],
  outputVolume: [75],
  noiseCancellation: true,
  autoGain: true,
  language: "en-US",
}

// ---------------------------------------------------------------------------
// Sub-components defined OUTSIDE the page component to avoid re-mount on render
// ---------------------------------------------------------------------------
function Section({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 space-y-5 shadow-sm"
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground text-base">{title}</h3>
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>
      <Separator />
      <div className="space-y-4">{children}</div>
    </motion.div>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------
export default function SettingsPage() {
  // Stable supabase singleton — not recreated on re-renders
  const [supabase] = useState(() => createClient())
  const { user } = useUser()
  const { theme, setTheme } = useTheme()

  const [mounted, setMounted] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [isPlayingTestTone, setIsPlayingTestTone] = useState(false)

  const [notifications, setNotifications] = useState<Notifications>(defaultNotifications)
  const [privacy, setPrivacy] = useState<Privacy>(defaultPrivacy)
  const [audio, setAudio] = useState<AudioSettings>(defaultAudio)

  // Avoid hydration mismatch on theme
  useEffect(() => {
    setMounted(true)
  }, [])

  // Load settings once when the user is available
  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false)
      return
    }

    const storageKey = `speakforge_settings_${user.id}`

    // 1. Try local storage for instant hydration
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(storageKey)
        if (cached) {
          const parsed = JSON.parse(cached)
          if (parsed.notifications) setNotifications(parsed.notifications)
          if (parsed.privacy) setPrivacy(parsed.privacy)
          if (parsed.audio) setAudio(parsed.audio)
          // theme is managed by next-themes separately
        }
      } catch {
        // ignore
      }
    }

    // 2. Sync from Supabase in background (skipped in temporary auth mode)
    if (TEMP_AUTH_DISABLED) {
      setIsLoading(false)
      return
    }

    const load = async () => {
      try {
        const { data, error } = await supabase
          .from("user_settings")
          .select("*")
          .eq("id", user.id)
          .single()

        if (!error && data) {
          // Do NOT call setTheme here — next-themes persists the theme
          // itself via its own localStorage key. Calling setTheme on every
          // mount was the bug that forced dark mode on every tab switch.
          if (data.notifications) setNotifications(data.notifications as unknown as Notifications)
          if (data.privacy) setPrivacy(data.privacy as unknown as Privacy)
          if (data.audio) {
            const a = data.audio as any
            setAudio({
              inputVolume: [a.inputVolume ?? 80],
              outputVolume: [a.outputVolume ?? 75],
              noiseCancellation: a.noiseCancellation ?? true,
              autoGain: a.autoGain ?? true,
              language: a.language ?? "en-US",
            })
          }
        }
      } catch {
        // Ignore if user_settings table is not migrated yet
      } finally {
        setIsLoading(false)
      }
    }

    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  // Play test audio chime
  const handleTestAudio = useCallback(() => {
    if (typeof window === "undefined") return
    try {
      setIsPlayingTestTone(true)
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()

      const volume = (audio.outputVolume[0] || 75) / 100
      gain.gain.setValueAtTime(volume * 0.3, audioCtx.currentTime)

      osc.type = "sine"
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime)
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.15)
      osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.3)

      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.5)

      setTimeout(() => {
        setIsPlayingTestTone(false)
        audioCtx.close()
      }, 550)
    } catch {
      setIsPlayingTestTone(false)
    }
  }, [audio.outputVolume])

  const handleSave = useCallback(async () => {
    setIsSaving(true)

    const payload = {
      theme: theme || "system",
      notifications,
      privacy,
      audio: {
        inputVolume: audio.inputVolume[0],
        outputVolume: audio.outputVolume[0],
        noiseCancellation: audio.noiseCancellation,
        autoGain: audio.autoGain,
        language: audio.language,
      },
      updated_at: new Date().toISOString(),
    }

    // Save to localStorage immediately
    if (typeof window !== "undefined" && user?.id) {
      try {
        localStorage.setItem(`speakforge_settings_${user.id}`, JSON.stringify(payload))
      } catch {
        // ignore
      }
    }

    // Save to Supabase if connected (skipped in temporary auth mode)
    if (!TEMP_AUTH_DISABLED && user?.id) {
      try {
        await supabase.from("user_settings").upsert({
          id: user.id,
          ...payload,
        } as any)
      } catch {
        // ignore table errors
      }
    }

    setIsSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }, [theme, notifications, privacy, audio, user?.id, supabase])

  // Stable callbacks for notifications
  const setNotifEmail = useCallback((v: boolean) => setNotifications((p) => ({ ...p, email: v })), [])
  const setNotifPush = useCallback((v: boolean) => setNotifications((p) => ({ ...p, push: v })), [])
  const setNotifSms = useCallback((v: boolean) => setNotifications((p) => ({ ...p, sms: v })), [])
  const setNotifWeekly = useCallback((v: boolean) => setNotifications((p) => ({ ...p, weeklyReport: v })), [])
  const setNotifReminders = useCallback((v: boolean) => setNotifications((p) => ({ ...p, sessionReminders: v })), [])
  const setNotifAchievements = useCallback((v: boolean) => setNotifications((p) => ({ ...p, achievements: v })), [])

  // Stable callbacks for privacy
  const setPrivacyProfile = useCallback((v: boolean) => setPrivacy((p) => ({ ...p, showProfile: v })), [])
  const setPrivacyAnalytics = useCallback((v: boolean) => setPrivacy((p) => ({ ...p, shareAnalytics: v })), [])
  const setPrivacyData = useCallback((v: boolean) => setPrivacy((p) => ({ ...p, dataCollection: v })), [])

  // Stable callbacks for audio
  const setAudioInput = useCallback((v: number[]) => setAudio((p) => ({ ...p, inputVolume: v })), [])
  const setAudioOutput = useCallback((v: number[]) => setAudio((p) => ({ ...p, outputVolume: v })), [])
  const setAudioNoise = useCallback((v: boolean) => setAudio((p) => ({ ...p, noiseCancellation: v })), [])
  const setAudioGain = useCallback((v: boolean) => setAudio((p) => ({ ...p, autoGain: v })), [])
  const setAudioLang = useCallback((v: string) => setAudio((p) => ({ ...p, language: v })), [])

  const currentTheme = useMemo(() => (mounted ? (theme as ThemeValue | undefined) ?? "system" : "system"), [mounted, theme])

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Customize your SpeakForge appearance, audio, and alerts
          </p>
        </div>
        <Button
          onClick={handleSave}
          className="shrink-0 rounded-xl gradient-primary text-primary-foreground shadow-sm transition-all"
          disabled={isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : saved ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Saved!
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>

      {/* Appearance (Theme) */}
      <Section
        title="Appearance"
        description="Choose how SpeakForge looks on your device"
        icon={Palette}
      >
        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 block font-semibold">
            Theme
          </Label>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map(({ value, label, icon: Icon }) => {
              const isSelected = currentTheme === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border hover:border-primary/40 text-muted-foreground"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      isSelected ? "text-primary font-semibold" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </Section>

      {/* Notifications */}
      <Section
        title="Notifications"
        description="Control what alerts and updates you receive"
        icon={Bell}
      >
        <ToggleRow
          label="Email Notifications"
          description="Receive interview score reports and analysis via email"
          checked={notifications.email}
          onChange={setNotifEmail}
        />
        <ToggleRow
          label="Push Notifications"
          description="Browser alerts for live coaching and practice streaks"
          checked={notifications.push}
          onChange={setNotifPush}
        />
        <ToggleRow
          label="SMS Practice Alerts"
          description="Direct SMS alerts for scheduled interview sessions"
          checked={notifications.sms}
          onChange={setNotifSms}
        />
        <Separator />
        <ToggleRow
          label="Weekly Performance Digest"
          description="Weekly summary of your voice clarity, WPM, and scores"
          checked={notifications.weeklyReport}
          onChange={setNotifWeekly}
        />
        <ToggleRow
          label="Practice Streak Reminders"
          description="Gentle daily reminders to maintain your speaking habits"
          checked={notifications.sessionReminders}
          onChange={setNotifReminders}
        />
        <ToggleRow
          label="Achievement Unlocks"
          description="Celebrate when you unlock new badges and reach goals"
          checked={notifications.achievements}
          onChange={setNotifAchievements}
        />
      </Section>

      {/* Audio & Voice Settings */}
      <Section
        title="Audio & Microphone"
        description="Configure microphone sensitivity, noise suppression, and playback"
        icon={Mic}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-foreground">Microphone Input Level</Label>
            <span className="text-xs font-semibold text-primary">{audio.inputVolume[0]}%</span>
          </div>
          <div className="flex items-center gap-4">
            <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
            <Slider
              value={audio.inputVolume}
              onValueChange={setAudioInput}
              max={100}
              step={1}
              className="flex-1"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-foreground">AI Speaker Output Volume</Label>
            <span className="text-xs font-semibold text-primary">{audio.outputVolume[0]}%</span>
          </div>
          <div className="flex items-center gap-4">
            <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
            <Slider
              value={audio.outputVolume}
              onValueChange={setAudioOutput}
              max={100}
              step={1}
              className="flex-1"
            />
          </div>
        </div>

        {/* Test Audio Button */}
        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestAudio}
            disabled={isPlayingTestTone}
            className="rounded-xl gap-2 text-xs"
          >
            <Play className="w-3.5 h-3.5 text-primary" />
            {isPlayingTestTone ? "Playing Tone..." : "Test Speaker Chime"}
          </Button>
        </div>

        <Separator />

        <ToggleRow
          label="Acoustic Noise Suppression"
          description="Filter out background fans and room echo during calls"
          checked={audio.noiseCancellation}
          onChange={setAudioNoise}
        />
        <ToggleRow
          label="Auto Gain Control (AGC)"
          description="Automatically adjust microphone sensitivity for consistent volume"
          checked={audio.autoGain}
          onChange={setAudioGain}
        />

        <div className="space-y-2 pt-1">
          <Label className="text-sm text-foreground flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" /> Preferred Speech Language
          </Label>
          <Select value={audio.language} onValueChange={setAudioLang}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en-US">English (US)</SelectItem>
              <SelectItem value="en-GB">English (UK)</SelectItem>
              <SelectItem value="en-IN">English (India)</SelectItem>
              <SelectItem value="es-ES">Spanish</SelectItem>
              <SelectItem value="fr-FR">French</SelectItem>
              <SelectItem value="de-DE">German</SelectItem>
              <SelectItem value="ja-JP">Japanese</SelectItem>
              <SelectItem value="zh-CN">Chinese (Simplified)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Section>

      {/* Privacy */}
      <Section
        title="Privacy & Data"
        description="Manage your profile visibility and data storage preferences"
        icon={Shield}
      >
        <ToggleRow
          label="Public Community Leaderboard"
          description="Allow others to see your practice score rank"
          checked={privacy.showProfile}
          onChange={setPrivacyProfile}
        />
        <ToggleRow
          label="Share Anonymous Analytics"
          description="Help benchmark interview scoring standards against global averages"
          checked={privacy.shareAnalytics}
          onChange={setPrivacyAnalytics}
        />
        <ToggleRow
          label="Session Transcript Improvement"
          description="Allow speech transcript logging to improve AI follow-up precision"
          checked={privacy.dataCollection}
          onChange={setPrivacyData}
        />
      </Section>
    </div>
  )
}
