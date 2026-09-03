"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import {
  Trophy,
  Star,
  Target,
  Zap,
  Award,
  Crown,
  Medal,
  Flame,
  BookOpen,
  Mic,
  MessageSquare,
  TrendingUp,
  Clock,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUser } from "@/components/providers/supabase-provider"
import {
  getUserSessions,
  calculateUserStats,
  UserSessionRecord,
  UserSessionStats,
} from "@/lib/sessions"

interface RawAchievementDef {
  id: number
  title: string
  description: string
  icon: React.ElementType
  category: string
  points: number
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary"
  checkUnlock: (sessions: UserSessionRecord[], stats: UserSessionStats) => {
    unlocked: boolean
    progress: number
    unlockedDate?: string
  }
}

const achievementDefinitions: RawAchievementDef[] = [
  {
    id: 1,
    title: "First Steps",
    description: "Complete your first interview or practice session",
    icon: Star,
    category: "beginner",
    points: 10,
    rarity: "common",
    checkUnlock: (sessions) => {
      const unlocked = sessions.length >= 1
      return {
        unlocked,
        progress: unlocked ? 100 : 0,
        unlockedDate: sessions[sessions.length - 1]?.createdAt,
      }
    },
  },
  {
    id: 2,
    title: "Conversation Starter",
    description: "Complete 3 AI interview sessions",
    icon: MessageSquare,
    category: "practice",
    points: 25,
    rarity: "common",
    checkUnlock: (sessions) => {
      const unlocked = sessions.length >= 3
      const progress = Math.min(Math.round((sessions.length / 3) * 100), 100)
      return {
        unlocked,
        progress,
        unlockedDate: sessions.length >= 3 ? sessions[sessions.length - 3]?.createdAt : undefined,
      }
    },
  },
  {
    id: 3,
    title: "Voice Master",
    description: "Complete 5 voice training sessions",
    icon: Mic,
    category: "voice",
    points: 50,
    rarity: "uncommon",
    checkUnlock: (sessions) => {
      const unlocked = sessions.length >= 5
      const progress = Math.min(Math.round((sessions.length / 5) * 100), 100)
      return {
        unlocked,
        progress,
        unlockedDate: sessions.length >= 5 ? sessions[sessions.length - 5]?.createdAt : undefined,
      }
    },
  },
  {
    id: 4,
    title: "Speed Demon",
    description: "Achieve an 85%+ score in any session",
    icon: Zap,
    category: "challenge",
    points: 75,
    rarity: "rare",
    checkUnlock: (sessions) => {
      const match = sessions.find((s) => s.score >= 85)
      const maxScore = sessions.length > 0 ? Math.max(...sessions.map((s) => s.score)) : 0
      const progress = Math.min(Math.round((maxScore / 85) * 100), 100)
      return {
        unlocked: !!match,
        progress,
        unlockedDate: match?.createdAt,
      }
    },
  },
  {
    id: 5,
    title: "Resource Scholar",
    description: "Explore learning guides and resources",
    icon: BookOpen,
    category: "learning",
    points: 30,
    rarity: "common",
    checkUnlock: (sessions) => {
      // Unlocks when candidate has 1 session or explored resources
      const unlocked = sessions.length >= 1
      return {
        unlocked,
        progress: unlocked ? 100 : 50,
        unlockedDate: sessions[0]?.createdAt,
      }
    },
  },
  {
    id: 6,
    title: "Week Warrior",
    description: "Maintain a practice streak of 3 or more days",
    icon: Flame,
    category: "streak",
    points: 100,
    rarity: "rare",
    checkUnlock: (_, stats) => {
      const unlocked = stats.streakDays >= 3
      const progress = Math.min(Math.round((stats.streakDays / 3) * 100), 100)
      return {
        unlocked,
        progress,
        unlockedDate: unlocked ? stats.recentSessions[0]?.createdAt : undefined,
      }
    },
  },
  {
    id: 7,
    title: "High Caliber",
    description: "Achieve a 90%+ score in any practice session",
    icon: Target,
    category: "challenge",
    points: 150,
    rarity: "epic",
    checkUnlock: (sessions) => {
      const match = sessions.find((s) => s.score >= 90)
      const maxScore = sessions.length > 0 ? Math.max(...sessions.map((s) => s.score)) : 0
      const progress = Math.min(Math.round((maxScore / 90) * 100), 100)
      return {
        unlocked: !!match,
        progress,
        unlockedDate: match?.createdAt,
      }
    },
  },
  {
    id: 8,
    title: "Pacing Pro",
    description: "Maintain optimal speaking rate between 120 and 160 WPM",
    icon: Clock,
    category: "voice",
    points: 40,
    rarity: "uncommon",
    checkUnlock: (sessions) => {
      const match = sessions.find((s) => (s.wpm || 0) >= 120 && (s.wpm || 0) <= 165)
      return {
        unlocked: !!match,
        progress: match ? 100 : sessions.length > 0 ? 50 : 0,
        unlockedDate: match?.createdAt,
      }
    },
  },
  {
    id: 9,
    title: "Clarity Champion",
    description: "Complete a session with 1 or fewer filler words",
    icon: Award,
    category: "voice",
    points: 60,
    rarity: "rare",
    checkUnlock: (sessions) => {
      const match = sessions.find(
        (s) => s.fillerCount !== undefined && s.fillerCount <= 1
      )
      return {
        unlocked: !!match,
        progress: match ? 100 : sessions.length > 0 ? 30 : 0,
        unlockedDate: match?.createdAt,
      }
    },
  },
  {
    id: 10,
    title: "Dedicated Orator",
    description: "Accumulate 5+ minutes of speech delivery",
    icon: Medal,
    category: "progress",
    points: 50,
    rarity: "uncommon",
    checkUnlock: (_, stats) => {
      const unlocked = stats.totalPracticeTimeMinutes >= 5
      const progress = Math.min(
        Math.round((stats.totalPracticeTimeMinutes / 5) * 100),
        100
      )
      return {
        unlocked,
        progress,
        unlockedDate: unlocked ? stats.recentSessions[0]?.createdAt : undefined,
      }
    },
  },
  {
    id: 11,
    title: "Behavioral Specialist",
    description: "Complete a Behavioral STAR method interview",
    icon: MessageSquare,
    category: "practice",
    points: 35,
    rarity: "common",
    checkUnlock: (sessions) => {
      const match = sessions.find(
        (s) =>
          s.type.toLowerCase().includes("behavioral") ||
          s.title.toLowerCase().includes("behavioral")
      )
      return {
        unlocked: !!match,
        progress: match ? 100 : 0,
        unlockedDate: match?.createdAt,
      }
    },
  },
  {
    id: 12,
    title: "Century Club",
    description: "Complete 10 total interview practice sessions",
    icon: Crown,
    category: "progress",
    points: 150,
    rarity: "legendary",
    checkUnlock: (sessions) => {
      const unlocked = sessions.length >= 10
      const progress = Math.min(Math.round((sessions.length / 10) * 100), 100)
      return {
        unlocked,
        progress,
        unlockedDate: sessions.length >= 10 ? sessions[sessions.length - 10]?.createdAt : undefined,
      }
    },
  },
]

const rarityColors: Record<string, { bg: string; text: string; border: string }> = {
  common: { bg: "bg-slate-500/10", text: "text-slate-600 dark:text-slate-300", border: "border-slate-300 dark:border-slate-700" },
  uncommon: { bg: "bg-emerald-500/10", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-300 dark:border-emerald-700" },
  rare: { bg: "bg-blue-500/10", text: "text-blue-600 dark:text-blue-400", border: "border-blue-300 dark:border-blue-700" },
  epic: { bg: "bg-purple-500/10", text: "text-purple-600 dark:text-purple-400", border: "border-purple-300 dark:border-purple-700" },
  legendary: { bg: "bg-amber-500/10", text: "text-amber-600 dark:text-amber-400", border: "border-amber-300 dark:border-amber-700" },
}

const categories = [
  { value: "all", label: "All" },
  { value: "beginner", label: "Beginner" },
  { value: "practice", label: "Practice" },
  { value: "voice", label: "Voice" },
  { value: "challenge", label: "Challenge" },
  { value: "streak", label: "Streak" },
  { value: "progress", label: "Progress" },
]

export default function AchievementsPage() {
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
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    const load = async () => {
      setLoading(true)
      const userSessions = await getUserSessions(user.id)
      const computed = calculateUserStats(userSessions)
      setSessions(userSessions)
      setStats(computed)
      setLoading(false)
    }

    load()
  }, [user?.id])

  // Compute live achievement states based on actual sessions
  const computedAchievements = useMemo(() => {
    return achievementDefinitions.map((def) => {
      const status = def.checkUnlock(sessions, stats)
      return {
        ...def,
        unlocked: status.unlocked,
        progress: status.progress,
        unlockedDate: status.unlockedDate,
      }
    })
  }, [sessions, stats])

  const totalPoints = computedAchievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.points, 0)
  const unlockedCount = computedAchievements.filter((a) => a.unlocked).length
  const totalAchievements = computedAchievements.length

  // Calculate dynamic rank
  const rankInfo = useMemo(() => {
    if (totalPoints < 100) {
      return {
        rank: "Bronze",
        nextRank: "Silver",
        targetPoints: 100,
        needed: 100 - totalPoints,
        progress: Math.min(Math.round((totalPoints / 100) * 100), 100),
      }
    } else if (totalPoints < 250) {
      return {
        rank: "Silver",
        nextRank: "Gold",
        targetPoints: 250,
        needed: 250 - totalPoints,
        progress: Math.min(Math.round(((totalPoints - 100) / 150) * 100), 100),
      }
    } else if (totalPoints < 500) {
      return {
        rank: "Gold",
        nextRank: "Platinum",
        targetPoints: 500,
        needed: 500 - totalPoints,
        progress: Math.min(Math.round(((totalPoints - 250) / 250) * 100), 100),
      }
    } else {
      return {
        rank: "Diamond",
        nextRank: "Master",
        targetPoints: 1000,
        needed: 0,
        progress: 100,
      }
    }
  }, [totalPoints])

  const recentlyUnlocked = computedAchievements
    .filter((a) => a.unlocked && a.unlockedDate)
    .sort(
      (a, b) =>
        new Date(b.unlockedDate!).getTime() - new Date(a.unlockedDate!).getTime()
    )
    .slice(0, 3)

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Achievements & Badges
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Earn points and level up your rank as you complete real interview practice sessions
          </p>
        </div>
        <Link href="/dashboard/leaderboard">
          <Button variant="outline" className="rounded-xl gap-2 border-primary/30 hover:bg-primary/10 transition-colors">
            <Trophy className="w-4 h-4 text-amber-500" />
            Community Leaderboard
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {/* Real Stats Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Points */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl">
                  <Trophy className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Points</p>
                  <p className="text-2xl font-bold text-foreground">{totalPoints}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Unlocked Badges */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-xl">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Unlocked</p>
                  <p className="text-2xl font-bold text-foreground">
                    {unlockedCount} / {totalAchievements}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Real Streak Days */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 rounded-xl">
                  <Flame className="h-6 w-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Current Streak</p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.streakDays} {stats.streakDays === 1 ? "day" : "days"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Real Dynamic Rank */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-xl">
                  <Medal className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Current Rank</p>
                  <p className="text-2xl font-bold text-foreground">{rankInfo.rank}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Progress to Next Rank */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              Progress to {rankInfo.nextRank} Rank
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {rankInfo.needed > 0
                ? `Earn ${rankInfo.needed} more points from interview sessions to reach ${rankInfo.nextRank} rank`
                : "Highest Rank Tier Achieved!"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-muted-foreground font-medium">{rankInfo.rank}</span>
                <span className="font-semibold text-primary">
                  {totalPoints} / {rankInfo.targetPoints} points
                </span>
                <span className="text-muted-foreground font-medium">{rankInfo.nextRank}</span>
              </div>
              <Progress value={rankInfo.progress} className="h-2.5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Achievements Category Tabs & Cards */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent p-0">
          {categories.map((category) => (
            <TabsTrigger
              key={category.value}
              value={category.value}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-full px-4 text-xs sm:text-sm"
            >
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category.value} value={category.value} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {computedAchievements
                .filter((a) => category.value === "all" || a.category === category.value)
                .map((achievement, index) => {
                  const Icon = achievement.icon
                  const rarity = rarityColors[achievement.rarity]

                  return (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <Card
                        className={`relative overflow-hidden transition-all duration-300 hover:shadow-md border-border h-full flex flex-col justify-between ${
                          achievement.unlocked
                            ? "bg-card border-primary/30"
                            : "bg-muted/30 opacity-75"
                        }`}
                      >
                        {!achievement.unlocked && (
                          <div className="absolute top-3 right-3 z-10">
                            <Lock className="h-4 w-4 text-muted-foreground/60" />
                          </div>
                        )}
                        <CardContent className="pt-6 flex flex-col justify-between h-full">
                          <div className="flex items-start gap-4">
                            <div
                              className={`p-3 rounded-xl shrink-0 ${
                                achievement.unlocked
                                  ? "gradient-primary text-primary-foreground shadow-sm"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              <Icon className="h-6 w-6" />
                            </div>
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between gap-2 pr-6">
                                <h3 className="font-semibold text-foreground text-sm truncate">
                                  {achievement.title}
                                </h3>
                              </div>
                              <Badge
                                variant="outline"
                                className={`${rarity.bg} ${rarity.text} ${rarity.border} capitalize text-[10px] px-1.5 py-0`}
                              >
                                {achievement.rarity}
                              </Badge>
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                {achievement.description}
                              </p>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-border/50 mt-4 space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-primary">
                                +{achievement.points} pts
                              </span>
                              {achievement.unlocked ? (
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Unlocked{" "}
                                  {achievement.unlockedDate
                                    ? new Date(achievement.unlockedDate).toLocaleDateString()
                                    : "Recently"}
                                </span>
                              ) : (
                                <span className="text-muted-foreground font-medium">
                                  {achievement.progress}% complete
                                </span>
                              )}
                            </div>
                            {!achievement.unlocked && (
                              <Progress value={achievement.progress} className="h-1.5" />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Recently Unlocked */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Recently Unlocked
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Your latest unlocked milestones from your interview practice
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentlyUnlocked.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground space-y-3 bg-muted/20 rounded-xl border border-dashed border-border">
                <Trophy className="w-10 h-10 text-muted-foreground/40" />
                <div>
                  <p className="font-semibold text-foreground text-sm">No badges unlocked yet</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    Complete your first AI interview or Agora voice call to unlock &ldquo;First Steps&rdquo; and earn your first points!
                  </p>
                </div>
                <Link href="/dashboard/voice">
                  <Button size="sm" className="rounded-xl gradient-primary text-primary-foreground gap-1.5 text-xs">
                    Start Voice Practice
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentlyUnlocked.map((achievement) => {
                  const Icon = achievement.icon
                  return (
                    <div
                      key={achievement.id}
                      className="flex items-center gap-4 p-3.5 rounded-xl bg-muted/30 border border-border"
                    >
                      <div className="p-2.5 gradient-primary text-primary-foreground rounded-xl shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">
                          {achievement.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {achievement.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-semibold text-primary">
                          +{achievement.points} pts
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(achievement.unlockedDate!).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
