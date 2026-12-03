"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  User, Mail, Phone, MapPin, Calendar, Edit3, Camera,
  Trophy, Mic, BarChart3, Target, Save, X, Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { useUser } from "@/components/providers/supabase-provider"
import { getUserSessions, calculateUserStats } from "@/lib/sessions"
import { TEMP_AUTH_DISABLED, getTempProfile, saveTempProfile } from "@/lib/temp-auth"

const badges = [
  { label: "Early Adopter", variant: "secondary" as const },
  { label: "Consistency King", variant: "secondary" as const },
  { label: "Voice Pro", variant: "secondary" as const },
  { label: "10-Day Streak", variant: "secondary" as const },
]

type ProfileForm = {
  name: string
  email: string
  phone: string
  location: string
  bio: string
}

export default function ProfilePage() {
  const supabase = createClient()
  const { user, isLoading: userLoading } = useUser()

  const [userStats, setUserStats] = useState({
    totalSessions: 0,
    averageScore: 0,
    confidenceLevel: 0,
  })

  useEffect(() => {
    if (!user?.id) return
    getUserSessions(user.id).then((sess) => {
      const computed = calculateUserStats(sess)
      setUserStats({
        totalSessions: computed.totalSessions,
        averageScore: computed.averageScore,
        confidenceLevel: computed.confidenceLevel,
      })
    })
  }, [user?.id])

  const stats = [
    {
      label: "Sessions Completed",
      value: userStats.totalSessions.toString(),
      icon: Mic,
      color: "text-blue-500",
    },
    {
      label: "Avg. Voice Score",
      value: userStats.averageScore > 0 ? `${userStats.averageScore}%` : "—",
      icon: BarChart3,
      color: "text-emerald-500",
    },
    {
      label: "Confidence Index",
      value: userStats.confidenceLevel > 0 ? `${userStats.confidenceLevel}%` : "—",
      icon: Target,
      color: "text-violet-500",
    },
    {
      label: "Achievements",
      value: userStats.totalSessions >= 5 ? "3 Unlocked" : userStats.totalSessions >= 1 ? "1 Unlocked" : "0 Unlocked",
      icon: Trophy,
      color: "text-amber-500",
    },
  ]

  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const [form, setForm] = useState<ProfileForm>({
    name: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
  })
  const [draft, setDraft] = useState<ProfileForm>(form)

  // Load profile from temporary storage or Supabase on mount
  useEffect(() => {
    if (userLoading) return
    if (!user) {
      setIsLoading(false)
      return
    }

    if (TEMP_AUTH_DISABLED) {
      const tempProfile = getTempProfile(user.id, {
        name: typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "",
        email: user.email ?? "",
      })
      setForm(tempProfile)
      setDraft(tempProfile)
      setIsLoading(false)
      return
    }

    const load = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      if (data) {
        const loaded: ProfileForm = {
          name: data.full_name ?? "",
          email: data.email ?? user.email ?? "",
          phone: data.phone ?? "",
          location: data.location ?? "",
          bio: data.bio ?? "",
        }
        setForm(loaded)
        setDraft(loaded)
      }
      setIsLoading(false)
    }

    load()
  }, [user, userLoading]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    if (!user) return
    setIsSaving(true)
    setSaveError(null)

    if (TEMP_AUTH_DISABLED) {
      saveTempProfile(user.id, draft)
      setForm(draft)
      setIsEditing(false)
      setIsSaving(false)
      return
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: draft.name,
        phone: draft.phone,
        location: draft.location,
        bio: draft.bio,
      })
      .eq("id", user.id)

    if (error) {
      setSaveError(error.message)
    } else {
      setForm(draft)
      setIsEditing(false)
    }
    setIsSaving(false)
  }

  const handleCancel = () => {
    setDraft(form)
    setIsEditing(false)
    setSaveError(null)
  }

  const initials = form.name
    ? form.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : (user?.email?.[0]?.toUpperCase() ?? "U")

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "—"

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your personal information and account details</p>
      </div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <Avatar className="h-24 w-24 rounded-2xl">
              <AvatarFallback className="rounded-2xl gradient-primary text-primary-foreground text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <button className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:opacity-90 transition-opacity">
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-foreground">{form.name || "—"}</h2>
            <p className="text-muted-foreground text-sm mt-1">{form.email}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {badges.map((b) => (
                <Badge key={b.label} variant={b.variant} className="text-xs">
                  {b.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Edit Button */}
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} variant="outline" className="shrink-0">
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2 shrink-0">
              <Button onClick={handleSave} size="sm" disabled={isSaving}>
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save
              </Button>
              <Button onClick={handleCancel} size="sm" variant="ghost" disabled={isSaving}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {saveError && (
          <p className="mt-4 text-sm text-destructive">{saveError}</p>
        )}
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5 flex flex-col gap-3">
            <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Personal Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-border bg-card p-6 space-y-6"
      >
        <h3 className="text-base font-semibold text-foreground">Personal Information</h3>
        <Separator />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Full Name */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
              <User className="w-3.5 h-3.5" /> Full Name
            </Label>
            {isEditing ? (
              <Input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
            ) : (
              <p className="text-foreground font-medium">{form.name || "—"}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
              <Mail className="w-3.5 h-3.5" /> Email Address
            </Label>
            <p className="text-foreground font-medium">{form.email || "—"}</p>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
              <Phone className="w-3.5 h-3.5" /> Phone Number
            </Label>
            {isEditing ? (
              <Input type="tel" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} />
            ) : (
              <p className="text-foreground font-medium">{form.phone || "—"}</p>
            )}
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" /> Location
            </Label>
            {isEditing ? (
              <Input value={draft.location} onChange={e => setDraft({ ...draft, location: e.target.value })} />
            ) : (
              <p className="text-foreground font-medium">{form.location || "—"}</p>
            )}
          </div>

          {/* Joined */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" /> Member Since
            </Label>
            <p className="text-foreground font-medium">{joinedDate}</p>
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <Label className="text-muted-foreground text-xs uppercase tracking-wider">Bio</Label>
          {isEditing ? (
            <Textarea
              value={draft.bio}
              onChange={e => setDraft({ ...draft, bio: e.target.value })}
              rows={3}
              className="resize-none"
              placeholder="Tell us about yourself..."
            />
          ) : (
            <p className="text-foreground">{form.bio || "—"}</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
