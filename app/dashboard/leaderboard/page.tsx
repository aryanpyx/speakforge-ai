"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import {
  Trophy,
  Crown,
  Medal,
  Flame,
  Star,
  Search,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Target,
  Zap,
  Users,
  CheckCircle2,
  Clock,
  Mic,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useUser } from "@/components/providers/supabase-provider"
import {
  getUserSessions,
  calculateUserStats,
  UserSessionRecord,
  UserSessionStats,
} from "@/lib/sessions"
import {
  COMMUNITY_LEADERBOARD,
  LeaderboardUser,
  getRankTierBadge,
} from "@/lib/leaderboard-data"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 },
}

export default function LeaderboardPage() {
  const { user } = useUser()
  const [sessions, setSessions] = useState<UserSessionRecord[]>([])
  const [stats, setStats] = useState<UserSessionStats>({
    totalSessions: 0,
    averageScore: 0,
    totalPracticeTimeMinutes: 0,
    confidenceLevel: 0,
    streakDays: 0,
    recentSessions: [],
  })

  const [searchQuery, setSearchQuery] = useState("")
  const [activeTrack, setActiveTrack] = useState<"all" | "engineering" | "product" | "leadership">("all")
  const [selectedUser, setSelectedUser] = useState<LeaderboardUser | null>(null)

  // Load current user real sessions
  useEffect(() => {
    if (!user?.id) return
    const load = async () => {
      const sess = await getUserSessions(user.id)
      const computed = calculateUserStats(sess)
      setSessions(sess)
      setStats(computed)
    }
    load()
  }, [user?.id])

  // Compute current user dynamic achievement points & rank
  const currentUserPoints = useMemo(() => {
    let pts = 0
    if (sessions.length >= 1) pts += 10 // First Steps
    if (sessions.length >= 3) pts += 25 // Conversation Starter
    if (sessions.length >= 5) pts += 50 // Voice Master
    if (sessions.some((s) => s.score >= 85)) pts += 75 // Speed Demon
    if (sessions.length >= 1) pts += 30 // Resource Scholar
    if (stats.streakDays >= 3) pts += 100 // Week Warrior
    if (sessions.some((s) => s.score >= 90)) pts += 150 // High Caliber
    if (sessions.some((s) => (s.wpm || 0) >= 120 && (s.wpm || 0) <= 165)) pts += 40 // Pacing Pro
    if (sessions.some((s) => s.fillerCount !== undefined && s.fillerCount <= 1)) pts += 60 // Clarity Champion
    if (stats.totalPracticeTimeMinutes >= 5) pts += 50 // Dedicated Orator
    if (sessions.some((s) => s.type.toLowerCase().includes("behavioral"))) pts += 35 // Behavioral
    if (sessions.length >= 10) pts += 150 // Century Club
    return pts
  }, [sessions, stats])

  const currentUserBadgesCount = useMemo(() => {
    let count = 0
    if (sessions.length >= 1) count++
    if (sessions.length >= 3) count++
    if (sessions.length >= 5) count++
    if (sessions.some((s) => s.score >= 85)) count++
    if (sessions.length >= 1) count++
    if (stats.streakDays >= 3) count++
    if (sessions.some((s) => s.score >= 90)) count++
    if (sessions.some((s) => (s.wpm || 0) >= 120 && (s.wpm || 0) <= 165)) count++
    if (sessions.some((s) => s.fillerCount !== undefined && s.fillerCount <= 1)) count++
    if (stats.totalPracticeTimeMinutes >= 5) count++
    if (sessions.some((s) => s.type.toLowerCase().includes("behavioral"))) count++
    if (sessions.length >= 10) count++
    return count
  }, [sessions, stats])

  const currentUserRankTier = useMemo(() => {
    if (currentUserPoints >= 500) return "Diamond"
    if (currentUserPoints >= 250) return "Gold"
    if (currentUserPoints >= 100) return "Silver"
    return "Bronze"
  }, [currentUserPoints])

  const currentUserName =
    user?.user_metadata?.full_name ??
    user?.email?.split("@")[0] ??
    "You"

  const currentUserInitials = useMemo(() => {
    const parts = currentUserName.trim().split(" ")
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    return currentUserName.substring(0, 2).toUpperCase()
  }, [currentUserName])

  // Build the complete combined leaderboard list with real user dynamically placed!
  const rankedUsers = useMemo(() => {
    const currentMember: LeaderboardUser = {
      id: user?.id || "current_user",
      name: currentUserName,
      title: "Interview Candidate",
      initials: currentUserInitials,
      points: currentUserPoints,
      unlockedBadgesCount: currentUserBadgesCount,
      totalSessions: stats.totalSessions,
      avgScore: stats.averageScore || 0,
      streakDays: stats.streakDays,
      rankTier: currentUserRankTier as any,
      topBadges: ["First Steps", "Practice Pioneer"],
      recentBadges: sessions.length > 0 ? [{ title: "First Steps", points: 10, date: "Recently" }] : [],
      track: "all",
      isCurrentUser: true,
    }

    // Combine community and current user
    const list = [...COMMUNITY_LEADERBOARD, currentMember]

    // Filter by track if not all
    const filtered =
      activeTrack === "all"
        ? list
        : list.filter((u) => u.track === activeTrack || u.isCurrentUser)

    // Filter by search query
    const searched = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.title.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Sort descending by points
    return searched.sort((a, b) => b.points - a.points)
  }, [
    user?.id,
    currentUserName,
    currentUserInitials,
    currentUserPoints,
    currentUserBadgesCount,
    stats,
    currentUserRankTier,
    activeTrack,
    searchQuery,
    sessions,
  ])

  // Find user current rank position
  const userRankPosition = useMemo(() => {
    const idx = rankedUsers.findIndex((u) => u.isCurrentUser)
    return idx !== -1 ? idx + 1 : rankedUsers.length
  }, [rankedUsers])

  const nextPersonAhead = useMemo(() => {
    const idx = rankedUsers.findIndex((u) => u.isCurrentUser)
    if (idx > 0) return rankedUsers[idx - 1]
    return null
  }, [rankedUsers])

  const topThree = useMemo(() => {
    return rankedUsers.slice(0, 3)
  }, [rankedUsers])

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-amber-500" />
            Community Leaderboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Compete with candidates globally, unlock achievement badges, and climb the ranks
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search candidate or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 rounded-xl border-border bg-card"
          />
        </div>
      </div>

      {/* Current User Standings Banner */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-primary/40 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/5 shadow-sm">
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 rounded-xl border-2 border-primary">
                <AvatarFallback className="rounded-xl gradient-primary text-primary-foreground font-bold">
                  {currentUserInitials}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-foreground text-base">{currentUserName}</p>
                  <Badge className="gradient-primary text-primary-foreground text-[10px] px-1.5 py-0">
                    You
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    Rank #{userRankPosition}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <strong>{currentUserPoints} pts</strong> • {currentUserBadgesCount}/12 Badges Unlocked • {stats.streakDays} Day Streak
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {nextPersonAhead && (
                <div className="text-right hidden md:block">
                  <p className="text-xs text-muted-foreground">Ahead of you:</p>
                  <p className="text-xs font-semibold text-foreground">
                    {nextPersonAhead.points - currentUserPoints} pts to pass {nextPersonAhead.name}
                  </p>
                </div>
              )}
              <Link href="/dashboard/voice">
                <Button size="sm" className="rounded-xl gradient-primary text-primary-foreground gap-1.5 shadow-sm">
                  <Mic className="w-3.5 h-3.5" />
                  Practice to Climb
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top 3 Podium Showcase */}
      {topThree.length >= 3 && searchQuery === "" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* 2nd Place */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="order-2 md:order-1"
          >
            <Card
              onClick={() => setSelectedUser(topThree[1])}
              className="h-full border-slate-300 dark:border-slate-700 bg-card hover:shadow-lg transition-all cursor-pointer group text-center p-6 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold mx-auto flex items-center justify-center mb-3 shadow-inner">
                  2
                </div>
                <Avatar className="h-16 w-16 rounded-2xl mx-auto border-2 border-slate-300 shadow-sm">
                  <AvatarFallback className="bg-slate-100 dark:bg-slate-800 text-foreground font-bold text-lg">
                    {topThree[1].initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center justify-center gap-1.5 mt-3">
                  <h3 className="font-bold text-foreground">{topThree[1].name}</h3>
                  {topThree[1].isCurrentUser && (
                    <Badge className="text-[10px] px-1 py-0 gradient-primary">You</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{topThree[1].title}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-border space-y-1">
                <p className="text-xl font-bold text-primary">{topThree[1].points} pts</p>
                <p className="text-xs text-muted-foreground">{topThree[1].unlockedBadgesCount} Badges • {topThree[1].streakDays}d Streak</p>
              </div>
            </Card>
          </motion.div>

          {/* 1st Place (Champion) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="order-1 md:order-2 md:-mt-3"
          >
            <Card
              onClick={() => setSelectedUser(topThree[0])}
              className="h-full border-amber-400/60 dark:border-amber-500/40 bg-card hover:shadow-xl transition-all cursor-pointer group text-center p-6 flex flex-col justify-between relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 gradient-primary" />
              <div>
                <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-500 font-bold mx-auto flex items-center justify-center mb-3 shadow-sm">
                  <Crown className="w-6 h-6 fill-amber-500 text-amber-500 animate-pulse" />
                </div>
                <Avatar className="h-20 w-20 rounded-2xl mx-auto border-2 border-amber-400 shadow-md">
                  <AvatarFallback className="gradient-primary text-primary-foreground font-bold text-2xl">
                    {topThree[0].initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center justify-center gap-1.5 mt-3">
                  <h3 className="font-bold text-foreground text-lg">{topThree[0].name}</h3>
                  {topThree[0].isCurrentUser && (
                    <Badge className="text-[10px] px-1 py-0 gradient-primary">You</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{topThree[0].title}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-border space-y-1">
                <p className="text-2xl font-black text-amber-500">{topThree[0].points} pts</p>
                <p className="text-xs text-muted-foreground">{topThree[0].unlockedBadgesCount} Badges • {topThree[0].streakDays}d Streak</p>
              </div>
            </Card>
          </motion.div>

          {/* 3rd Place */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="order-3"
          >
            <Card
              onClick={() => setSelectedUser(topThree[2])}
              className="h-full border-amber-700/30 dark:border-amber-600/30 bg-card hover:shadow-lg transition-all cursor-pointer group text-center p-6 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-full bg-amber-700/10 text-amber-700 dark:text-amber-500 font-bold mx-auto flex items-center justify-center mb-3 shadow-inner">
                  3
                </div>
                <Avatar className="h-16 w-16 rounded-2xl mx-auto border-2 border-amber-700/40 shadow-sm">
                  <AvatarFallback className="bg-muted text-foreground font-bold text-lg">
                    {topThree[2].initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center justify-center gap-1.5 mt-3">
                  <h3 className="font-bold text-foreground">{topThree[2].name}</h3>
                  {topThree[2].isCurrentUser && (
                    <Badge className="text-[10px] px-1 py-0 gradient-primary">You</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{topThree[2].title}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-border space-y-1">
                <p className="text-xl font-bold text-primary">{topThree[2].points} pts</p>
                <p className="text-xs text-muted-foreground">{topThree[2].unlockedBadgesCount} Badges • {topThree[2].streakDays}d Streak</p>
              </div>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Track Filters */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Candidates" },
            { id: "engineering", label: "Software & Tech" },
            { id: "product", label: "Product & Strategy" },
            { id: "leadership", label: "Management & Exec" },
          ].map((track) => (
            <Button
              key={track.id}
              variant={activeTrack === track.id ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTrack(track.id as any)}
              className={`rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeTrack === track.id
                  ? "gradient-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {track.label}
            </Button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground hidden sm:inline-block">
          {rankedUsers.length} ranked candidates
        </span>
      </div>

      {/* Leaderboard Table / Rankings List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        {rankedUsers.map((candidate, index) => {
          const rankNum = index + 1
          const tierStyle = getRankTierBadge(candidate.rankTier)

          return (
            <motion.div key={candidate.id} variants={itemVariants}>
              <Card
                onClick={() => setSelectedUser(candidate)}
                className={`transition-all hover:shadow-md cursor-pointer group border-border ${
                  candidate.isCurrentUser
                    ? "border-primary/50 bg-primary/5 ring-1 ring-primary/20"
                    : "bg-card hover:border-primary/30"
                }`}
              >
                <CardContent className="p-4 sm:p-5 flex items-center gap-4">
                  {/* Rank Position */}
                  <div className="w-8 sm:w-10 text-center font-extrabold text-base sm:text-lg shrink-0">
                    {rankNum === 1 ? (
                      <Crown className="w-6 h-6 text-amber-500 fill-amber-500 mx-auto" />
                    ) : rankNum === 2 ? (
                      <Medal className="w-6 h-6 text-slate-400 fill-slate-400 mx-auto" />
                    ) : rankNum === 3 ? (
                      <Medal className="w-6 h-6 text-amber-700 fill-amber-700 mx-auto" />
                    ) : (
                      <span className="text-muted-foreground">#{rankNum}</span>
                    )}
                  </div>

                  {/* Candidate Info */}
                  <Avatar className="h-11 w-11 rounded-xl shrink-0 border border-border">
                    <AvatarFallback
                      className={`font-bold text-sm ${
                        candidate.isCurrentUser
                          ? "gradient-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {candidate.initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground text-sm sm:text-base truncate">
                        {candidate.name}
                      </p>
                      {candidate.isCurrentUser && (
                        <Badge className="text-[10px] px-1.5 py-0 gradient-primary shrink-0">
                          You
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className={`${tierStyle.bg} ${tierStyle.text} ${tierStyle.border} text-[10px] px-1.5 py-0 capitalize hidden sm:inline-flex`}
                      >
                        {candidate.rankTier}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{candidate.title}</p>
                  </div>

                  {/* Badges & Streak Info */}
                  <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground">
                    <div className="text-center">
                      <p className="font-semibold text-foreground">{candidate.unlockedBadgesCount}/12</p>
                      <p className="text-[10px]">Badges</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-foreground">{candidate.streakDays}d</p>
                      <p className="text-[10px]">Streak</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-foreground">{candidate.avgScore}%</p>
                      <p className="text-[10px]">Avg Score</p>
                    </div>
                  </div>

                  {/* Points & Action */}
                  <div className="text-right shrink-0">
                    <p className="text-base sm:text-lg font-bold text-primary">
                      {candidate.points} pts
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[11px] px-2 text-muted-foreground group-hover:text-primary transition-colors p-0"
                    >
                      View Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {/* User Achievement Showcase Dialog */}
      <Dialog
        open={!!selectedUser}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null)
        }}
      >
        <DialogContent className="max-w-xl p-6 rounded-2xl">
          {selectedUser && (
            <div className="space-y-6">
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 rounded-2xl border-2 border-primary">
                    <AvatarFallback className="gradient-primary text-primary-foreground font-bold text-xl">
                      {selectedUser.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <DialogTitle className="text-xl font-bold text-foreground">
                        {selectedUser.name}
                      </DialogTitle>
                      {selectedUser.isCurrentUser && (
                        <Badge className="gradient-primary text-[10px]">You</Badge>
                      )}
                    </div>
                    <DialogDescription className="text-sm text-muted-foreground mt-0.5">
                      {selectedUser.title}
                    </DialogDescription>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs capitalize">
                        {selectedUser.rankTier} Rank
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {selectedUser.points} Achievement Points
                      </Badge>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              {/* Performance Summary Metrics */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-muted/40 border border-border text-center">
                <div>
                  <p className="text-xs text-muted-foreground">Badges Unlocked</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">
                    {selectedUser.unlockedBadgesCount} / 12
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Sessions</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">
                    {selectedUser.totalSessions}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Current Streak</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">
                    {selectedUser.streakDays} days
                  </p>
                </div>
              </div>

              {/* Badges Showcase */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" />
                  Unlocked Badges & Milestones
                </h4>
                <div className="space-y-2">
                  {selectedUser.recentBadges.length > 0 ? (
                    selectedUser.recentBadges.map((badge, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-xl bg-card border border-border"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-xs font-medium text-foreground">{badge.title}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-semibold text-primary">+{badge.points} pts</span>
                          <p className="text-[10px] text-muted-foreground">{badge.date}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
                      {selectedUser.isCurrentUser
                        ? "Complete your first practice session to unlock badges!"
                        : "No recent public badges showcased."}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <Link href="/dashboard/voice" onClick={() => setSelectedUser(null)}>
                  <Button className="w-full rounded-xl gradient-primary text-primary-foreground gap-2">
                    <Mic className="w-4 h-4" />
                    Practice Interview Now
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
