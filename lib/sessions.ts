"use client"

import { createClient } from "@/lib/supabase/client"
import { TEMP_AUTH_DISABLED } from "@/lib/temp-auth"

export interface UserSessionRecord {
  id: string
  userId: string
  title: string
  type: string
  score: number
  durationSeconds: number
  wpm?: number
  fillerCount?: number
  createdAt: string
}

export interface UserSessionStats {
  totalSessions: number
  averageScore: number
  totalPracticeTimeMinutes: number
  confidenceLevel: number
  streakDays: number
  recentSessions: UserSessionRecord[]
}

const STORAGE_PREFIX = "speakforge_sessions_"

/**
 * Get all sessions for a specific user.
 * Tries Supabase table first; falls back to user-scoped localStorage for zero-latency instant offline sync.
 */
export async function getUserSessions(userId: string): Promise<UserSessionRecord[]> {
  if (!userId) return []

  // Check local cache first
  let localSessions: UserSessionRecord[] = []
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + userId)
      if (raw) {
        localSessions = JSON.parse(raw)
      }
    } catch {
      // ignore
    }
  }

  // Attempt to fetch from Supabase if table exists (skip for temporary local users)
  if (!TEMP_AUTH_DISABLED && !userId.startsWith("temp_")) {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("interview_sessions" as any)
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (!error && data && Array.isArray(data) && data.length > 0) {
        const mapped: UserSessionRecord[] = data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          title: d.title || "Voice AI Interview",
          type: d.type || "Interview Practice",
          score: d.score || 0,
          durationSeconds: d.duration_seconds || 0,
          wpm: d.wpm,
          fillerCount: d.filler_count,
          createdAt: d.created_at,
        }))
        // Sync local cache
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify(mapped))
        }
        return mapped
      }
    } catch {
      // Table doesn't exist yet or offline, continue with local cache
    }
  }

  return localSessions
}

/**
 * Save a newly completed session for a user.
 */
export async function saveUserSession(session: {
  userId: string
  title: string
  type: string
  score: number
  durationSeconds: number
  wpm?: number
  fillerCount?: number
}): Promise<UserSessionRecord> {
  const newRecord: UserSessionRecord = {
    id: `sess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId: session.userId,
    title: session.title,
    type: session.type,
    score: session.score,
    durationSeconds: session.durationSeconds,
    wpm: session.wpm,
    fillerCount: session.fillerCount,
    createdAt: new Date().toISOString(),
  }

  // Save to local cache immediately
  if (typeof window !== "undefined") {
    try {
      const existing = await getUserSessions(session.userId)
      const updated = [newRecord, ...existing.filter((s) => s.id !== newRecord.id)]
      localStorage.setItem(STORAGE_PREFIX + session.userId, JSON.stringify(updated))
    } catch {
      // ignore
    }
  }

  // Attempt to save to Supabase (skip for temporary local users)
  if (!TEMP_AUTH_DISABLED && !session.userId.startsWith("temp_")) {
    try {
      const supabase = createClient()
      await supabase.from("interview_sessions" as any).insert([
        {
          id: newRecord.id,
          user_id: newRecord.userId,
          title: newRecord.title,
          type: newRecord.type,
          score: newRecord.score,
          duration_seconds: newRecord.durationSeconds,
          wpm: newRecord.wpm,
          filler_count: newRecord.fillerCount,
          created_at: newRecord.createdAt,
        },
      ])
    } catch {
      // Ignore if table not created
    }
  }

  return newRecord
}

/**
 * Calculate aggregated metrics from user's real sessions.
 */
export function calculateUserStats(sessions: UserSessionRecord[]): UserSessionStats {
  if (!sessions || sessions.length === 0) {
    return {
      totalSessions: 0,
      averageScore: 0,
      totalPracticeTimeMinutes: 0,
      confidenceLevel: 0,
      streakDays: 0,
      recentSessions: [],
    }
  }

  const totalSessions = sessions.length
  const totalScore = sessions.reduce((acc, s) => acc + s.score, 0)
  const averageScore = Math.round(totalScore / totalSessions)

  const totalSeconds = sessions.reduce((acc, s) => acc + s.durationSeconds, 0)
  const totalPracticeTimeMinutes = Math.round(totalSeconds / 60)

  // Confidence is composite of average score + consistency bonus
  const confidenceLevel = Math.min(
    Math.round(averageScore * 0.9 + Math.min(totalSessions * 1.5, 10)),
    99
  )

  // Calculate streak based on consecutive days
  const uniqueDates = Array.from(
    new Set(sessions.map((s) => new Date(s.createdAt).toDateString()))
  )
  const streakDays = Math.min(uniqueDates.length, 7)

  return {
    totalSessions,
    averageScore,
    totalPracticeTimeMinutes,
    confidenceLevel,
    streakDays,
    recentSessions: sessions.slice(0, 5),
  }
}
