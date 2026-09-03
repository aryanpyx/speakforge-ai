"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import {
  MessageSquare,
  Mic,
  TrendingUp,
  Clock,
  Target,
  Trophy,
  ArrowRight,
  Play,
  Flame,
  Award,
  Sparkles,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useUser } from "@/components/providers/supabase-provider"
import {
  getUserSessions,
  calculateUserStats,
  UserSessionStats,
  UserSessionRecord,
} from "@/lib/sessions"

const quickActions = [
  {
    title: "Start Interview",
    description: "Practice with AI coach",
    icon: MessageSquare,
    href: "/dashboard/practice",
    gradient: "gradient-primary",
  },
  {
    title: "Voice Training",
    description: "Improve your delivery",
    icon: Mic,
    href: "/dashboard/voice",
    gradient: "bg-secondary",
  },
  {
    title: "View Analytics",
    description: "Track your progress",
    icon: TrendingUp,
    href: "/dashboard/analytics",
    gradient: "bg-accent",
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

function formatRelativeTime(dateString: string) {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    if (diffMins < 2) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays === 1) return "Yesterday"
    return `${diffDays}d ago`
  } catch {
    return "Recently"
  }
}

export default function DashboardPage() {
  const { user, isLoading: userLoading } = useUser()
  const [stats, setStats] = useState<UserSessionStats>({
    totalSessions: 0,
    averageScore: 0,
    totalPracticeTimeMinutes: 0,
    confidenceLevel: 0,
    streakDays: 0,
    recentSessions: [],
  })
  const [loadingSessions, setLoadingSessions] = useState(true)

  // Real user display name
  const displayName =
    user?.user_metadata?.full_name ??
    user?.email?.split("@")[0] ??
    "there"

  useEffect(() => {
    if (!user) {
      setLoadingSessions(false)
      return
    }

    const load = async () => {
      setLoadingSessions(true)
      const userSessions = await getUserSessions(user.id)
      const computed = calculateUserStats(userSessions)
      setStats(computed)
      setLoadingSessions(false)
    }

    load()
  }, [user])

  const practiceGoal = 5
  const practiceProgress = Math.min(Math.round((stats.totalSessions / practiceGoal) * 100), 100)

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Real Welcome Section */}
      <motion.div variants={itemVariants}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Welcome back, {displayName}!
            </h1>
            <p className="text-muted-foreground mt-1">
              {stats.totalSessions > 0
                ? `You've completed ${stats.totalSessions} session${stats.totalSessions === 1 ? "" : "s"} so far. Keep the momentum going!`
                : "Ready to practice? Start your first AI session to begin tracking your scores!"}
            </p>
          </div>
          <Link href="/dashboard/voice">
            <Button className="gradient-primary text-primary-foreground rounded-xl hover:brightness-110 transition-all group shadow-sm">
              <Play className="w-4 h-4 mr-2" />
              Start Agora Voice Call
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Real Stats Grid */}
      <motion.div variants={itemVariants} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Practice Sessions */}
        <Card className="border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Practice Sessions</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {stats.totalSessions}
                </p>
                <p className="text-xs text-primary mt-1">
                  {stats.totalSessions > 0 ? `${stats.totalSessions} completed` : "No sessions yet"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Voice Score */}
        <Card className="border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Voice Score</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {stats.averageScore > 0 ? `${stats.averageScore}%` : "—"}
                </p>
                <p className="text-xs text-primary mt-1">
                  {stats.averageScore > 0 ? "Based on real sessions" : "Take a session to unlock"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
                <Mic className="w-5 h-5 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Confidence Level */}
        <Card className="border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Confidence Level</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {stats.confidenceLevel > 0 ? `${stats.confidenceLevel}%` : "—"}
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  {stats.confidenceLevel > 0 ? "Communication index" : "Awaiting baseline"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Practice Time */}
        <Card className="border-border hover:border-primary/30 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Practice Time</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {stats.totalPracticeTimeMinutes >= 60
                    ? `${(stats.totalPracticeTimeMinutes / 60).toFixed(1)}h`
                    : `${stats.totalPracticeTimeMinutes}m`}
                </p>
                <p className="text-xs text-primary mt-1">
                  {stats.totalPracticeTimeMinutes > 0 ? "Total speech time" : "0 hours recorded"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-3 gap-4">
                {quickActions.map((action) => (
                  <Link key={action.title} href={action.href}>
                    <div className="group p-6 rounded-2xl border border-border hover:border-primary/30 hover:shadow-md transition-all cursor-pointer h-full flex flex-col justify-between">
                      <div>
                        <div
                          className={`w-12 h-12 rounded-xl ${action.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                        >
                          <action.icon className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <h3 className="font-semibold text-foreground">{action.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Weekly Goals */}
        <motion.div variants={itemVariants}>
          <Card className="border-border h-full">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Your Practice Target
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground">Completed Sessions</span>
                  <span className="text-sm font-medium text-primary">
                    {stats.totalSessions} / {practiceGoal}
                  </span>
                </div>
                <Progress value={practiceProgress} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground">Voice Score Benchmark</span>
                  <span className="text-sm font-medium text-primary">
                    {stats.averageScore > 0 ? `${stats.averageScore}/90` : "—"}
                  </span>
                </div>
                <Progress
                  value={stats.averageScore > 0 ? Math.min((stats.averageScore / 90) * 100, 100) : 0}
                  className="h-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground">Confidence Benchmark</span>
                  <span className="text-sm font-medium text-primary">
                    {stats.confidenceLevel > 0 ? `${stats.confidenceLevel}/95` : "—"}
                  </span>
                </div>
                <Progress
                  value={stats.confidenceLevel > 0 ? Math.min((stats.confidenceLevel / 95) * 100, 100) : 0}
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Sessions & Achievements */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Real Recent Sessions */}
        <motion.div variants={itemVariants}>
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Sessions</CardTitle>
              <Link href="/dashboard/voice">
                <Button variant="ghost" size="sm" className="text-primary">
                  New Session
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {stats.recentSessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
                    <Mic className="w-6 h-6 text-muted-foreground/60" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">No sessions recorded yet</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                      Complete your first Agora voice practice session to see your real-time scoring and progress history here.
                    </p>
                  </div>
                  <Link href="/dashboard/voice">
                    <Button size="sm" className="rounded-xl gradient-primary text-primary-foreground mt-2">
                      Start Voice Practice
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{session.title}</p>
                        <p className="text-sm text-muted-foreground truncate">{session.type}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-semibold text-primary">{session.score}%</p>
                        <p className="text-xs text-muted-foreground">
                          {formatRelativeTime(session.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Real Achievements / Milestones */}
        <motion.div variants={itemVariants}>
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                Achievements
              </CardTitle>
              <Link href="/dashboard/achievements">
                <Button variant="ghost" size="sm" className="text-primary">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    title: "First Words",
                    description: "Complete your first AI interview session",
                    unlocked: stats.totalSessions >= 1,
                    icon: Zap,
                  },
                  {
                    title: "Speech Master",
                    description: "Achieve an 85%+ score in any interview session",
                    unlocked: stats.averageScore >= 85,
                    icon: Award,
                  },
                  {
                    title: "Consistent Practitioner",
                    description: "Complete 5 or more practice sessions",
                    unlocked: stats.totalSessions >= 5,
                    icon: Flame,
                  },
                ].map((ach, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                      ach.unlocked
                        ? "border-primary/40 bg-primary/5"
                        : "border-border opacity-60 bg-muted/20"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        ach.unlocked
                          ? "gradient-primary text-primary-foreground shadow-sm"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <ach.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground text-sm">{ach.title}</p>
                        {ach.unlocked && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Unlocked
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
