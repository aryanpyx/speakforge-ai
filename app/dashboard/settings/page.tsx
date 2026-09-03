"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Bell, Shield, Palette, Mic, Globe, Moon, Sun, Monitor,
  Volume2, Eye, EyeOff, Smartphone, Mail, MessageSquare,
  ChevronRight, Check
} from "lucide-react"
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

type Theme = "light" | "dark" | "system"

const themeOptions: { value: Theme; label: string; icon: React.ElementType }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

export default function SettingsPage() {
  const [theme, setTheme] = useState<Theme>("dark")
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    weeklyReport: true,
    sessionReminders: true,
    achievements: true,
  })
  const [privacy, setPrivacy] = useState({
    showProfile: true,
    shareAnalytics: false,
    dataCollection: true,
  })
  const [audio, setAudio] = useState({
    inputVolume: [80],
    outputVolume: [75],
    noiseCancellation: true,
    autoGain: true,
    language: "en-US",
  })
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const Section = ({ title, description, icon: Icon, children }: {
    title: string
    description: string
    icon: React.ElementType
    children: React.ReactNode
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 space-y-5"
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Separator />
      <div className="space-y-4">{children}</div>
    </motion.div>
  )

  const ToggleRow = ({ label, description, checked, onChange }: {
    label: string
    description?: string
    checked: boolean
    onChange: (v: boolean) => void
  }) => (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Customize your SpeakForge experience</p>
        </div>
        <Button onClick={handleSave} className="shrink-0">
          {saved ? (
            <><Check className="w-4 h-4 mr-2" />Saved!</>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>

      {/* Appearance */}
      <Section title="Appearance" description="Choose how SpeakForge looks on your device" icon={Palette}>
        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 block">Theme</Label>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  theme === value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <Icon className={`w-5 h-5 ${theme === value ? "text-primary" : "text-muted-foreground"}`} />
                <span className={`text-sm font-medium ${theme === value ? "text-primary" : "text-muted-foreground"}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" description="Control what alerts and updates you receive" icon={Bell}>
        <ToggleRow
          label="Email Notifications"
          description="Receive updates and reports via email"
          checked={notifications.email}
          onChange={v => setNotifications(p => ({ ...p, email: v }))}
        />
        <ToggleRow
          label="Push Notifications"
          description="Browser and mobile push alerts"
          checked={notifications.push}
          onChange={v => setNotifications(p => ({ ...p, push: v }))}
        />
        <ToggleRow
          label="SMS Alerts"
          description="Get important alerts via text message"
          checked={notifications.sms}
          onChange={v => setNotifications(p => ({ ...p, sms: v }))}
        />
        <Separator />
        <ToggleRow
          label="Weekly Progress Report"
          description="Summary of your week's achievements"
          checked={notifications.weeklyReport}
          onChange={v => setNotifications(p => ({ ...p, weeklyReport: v }))}
        />
        <ToggleRow
          label="Session Reminders"
          description="Reminders for your scheduled practice sessions"
          checked={notifications.sessionReminders}
          onChange={v => setNotifications(p => ({ ...p, sessionReminders: v }))}
        />
        <ToggleRow
          label="Achievement Unlocks"
          description="Celebrate when you hit a milestone"
          checked={notifications.achievements}
          onChange={v => setNotifications(p => ({ ...p, achievements: v }))}
        />
      </Section>

      {/* Audio Settings */}
      <Section title="Audio & Voice" description="Configure microphone and playback preferences" icon={Mic}>
        <div className="space-y-1">
          <Label className="text-sm text-muted-foreground">Input Volume</Label>
          <div className="flex items-center gap-4">
            <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
            <Slider
              value={audio.inputVolume}
              onValueChange={v => setAudio(p => ({ ...p, inputVolume: v }))}
              max={100}
              step={1}
              className="flex-1"
            />
            <span className="text-sm font-medium w-8 text-right">{audio.inputVolume[0]}%</span>
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-sm text-muted-foreground">Output Volume</Label>
          <div className="flex items-center gap-4">
            <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
            <Slider
              value={audio.outputVolume}
              onValueChange={v => setAudio(p => ({ ...p, outputVolume: v }))}
              max={100}
              step={1}
              className="flex-1"
            />
            <span className="text-sm font-medium w-8 text-right">{audio.outputVolume[0]}%</span>
          </div>
        </div>
        <ToggleRow
          label="Noise Cancellation"
          description="Filter out background noise during sessions"
          checked={audio.noiseCancellation}
          onChange={v => setAudio(p => ({ ...p, noiseCancellation: v }))}
        />
        <ToggleRow
          label="Auto Gain Control"
          description="Automatically adjust microphone sensitivity"
          checked={audio.autoGain}
          onChange={v => setAudio(p => ({ ...p, autoGain: v }))}
        />
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground flex items-center gap-2">
            <Globe className="w-4 h-4" /> Speech Language
          </Label>
          <Select
            value={audio.language}
            onValueChange={v => setAudio(p => ({ ...p, language: v }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en-US">English (US)</SelectItem>
              <SelectItem value="en-GB">English (UK)</SelectItem>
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
      <Section title="Privacy & Data" description="Manage your privacy and data sharing preferences" icon={Shield}>
        <ToggleRow
          label="Public Profile"
          description="Allow others to view your profile and achievements"
          checked={privacy.showProfile}
          onChange={v => setPrivacy(p => ({ ...p, showProfile: v }))}
        />
        <ToggleRow
          label="Share Analytics"
          description="Help us improve SpeakForge by sharing anonymized usage data"
          checked={privacy.shareAnalytics}
          onChange={v => setPrivacy(p => ({ ...p, shareAnalytics: v }))}
        />
        <ToggleRow
          label="Data Collection"
          description="Allow session recordings for AI model improvement"
          checked={privacy.dataCollection}
          onChange={v => setPrivacy(p => ({ ...p, dataCollection: v }))}
        />
        <Separator />
        <button className="flex items-center justify-between w-full text-left group">
          <div>
            <p className="text-sm font-medium text-destructive">Delete Account</p>
            <p className="text-xs text-muted-foreground mt-0.5">Permanently delete your account and all data</p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-destructive transition-colors" />
        </button>
      </Section>
    </div>
  )
}
