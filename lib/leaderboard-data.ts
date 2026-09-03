export interface LeaderboardUser {
  id: string
  name: string
  title: string
  avatarUrl?: string
  initials: string
  points: number
  unlockedBadgesCount: number
  totalSessions: number
  avgScore: number
  streakDays: number
  rankTier: "Diamond" | "Platinum" | "Gold" | "Silver" | "Bronze"
  topBadges: string[]
  recentBadges: { title: string; points: number; date: string }[]
  track: "engineering" | "product" | "leadership" | "all"
  isCurrentUser?: boolean
}

export const COMMUNITY_LEADERBOARD: LeaderboardUser[] = [
  {
    id: "user_sarah_j",
    name: "Sarah Jenkins",
    title: "Senior Product Manager",
    initials: "SJ",
    points: 485,
    unlockedBadgesCount: 11,
    totalSessions: 34,
    avgScore: 94,
    streakDays: 14,
    rankTier: "Diamond",
    topBadges: ["High Caliber", "Century Club", "Week Warrior"],
    recentBadges: [
      { title: "Century Club", points: 150, date: "2 days ago" },
      { title: "High Caliber", points: 150, date: "5 days ago" },
      { title: "Week Warrior", points: 100, date: "1 week ago" },
    ],
    track: "product",
  },
  {
    id: "user_alex_r",
    name: "Alex Rivera",
    title: "Distributed Systems Lead",
    initials: "AR",
    points: 420,
    unlockedBadgesCount: 10,
    totalSessions: 28,
    avgScore: 92,
    streakDays: 9,
    rankTier: "Platinum",
    topBadges: ["Technical Specialist", "High Caliber", "Pacing Pro"],
    recentBadges: [
      { title: "Technical Specialist", points: 50, date: "Yesterday" },
      { title: "High Caliber", points: 150, date: "3 days ago" },
      { title: "Pacing Pro", points: 40, date: "1 week ago" },
    ],
    track: "engineering",
  },
  {
    id: "user_priya_s",
    name: "Priya Sharma",
    title: "Solutions Architect",
    initials: "PS",
    points: 365,
    unlockedBadgesCount: 8,
    totalSessions: 22,
    avgScore: 89,
    streakDays: 7,
    rankTier: "Gold",
    topBadges: ["Behavioral Specialist", "Speed Demon", "Voice Master"],
    recentBadges: [
      { title: "Speed Demon", points: 75, date: "3 days ago" },
      { title: "Voice Master", points: 50, date: "4 days ago" },
      { title: "Behavioral Specialist", points: 35, date: "1 week ago" },
    ],
    track: "engineering",
  },
  {
    id: "user_david_c",
    name: "David Chen",
    title: "Full Stack Engineer",
    initials: "DC",
    points: 290,
    unlockedBadgesCount: 7,
    totalSessions: 16,
    avgScore: 88,
    streakDays: 5,
    rankTier: "Gold",
    topBadges: ["Clarity Champion", "Speed Demon", "Pacing Pro"],
    recentBadges: [
      { title: "Clarity Champion", points: 60, date: "4 days ago" },
      { title: "Pacing Pro", points: 40, date: "6 days ago" },
      { title: "Speed Demon", points: 75, date: "2 weeks ago" },
    ],
    track: "engineering",
  },
  {
    id: "user_elena_r",
    name: "Elena Rostova",
    title: "Engineering Manager",
    initials: "ER",
    points: 245,
    unlockedBadgesCount: 6,
    totalSessions: 14,
    avgScore: 87,
    streakDays: 4,
    rankTier: "Silver",
    topBadges: ["Behavioral Specialist", "Voice Master", "Dedicated Orator"],
    recentBadges: [
      { title: "Voice Master", points: 50, date: "5 days ago" },
      { title: "Dedicated Orator", points: 50, date: "1 week ago" },
    ],
    track: "leadership",
  },
  {
    id: "user_marcus_w",
    name: "Marcus Williams",
    title: "VP of Product Strategy",
    initials: "MW",
    points: 195,
    unlockedBadgesCount: 5,
    totalSessions: 11,
    avgScore: 86,
    streakDays: 3,
    rankTier: "Silver",
    topBadges: ["Behavioral Specialist", "First Steps", "Conversation Starter"],
    recentBadges: [
      { title: "Conversation Starter", points: 25, date: "1 week ago" },
      { title: "Behavioral Specialist", points: 35, date: "2 weeks ago" },
    ],
    track: "leadership",
  },
  {
    id: "user_ananya_k",
    name: "Ananya Kulkarni",
    title: "Frontend Architect",
    initials: "AK",
    points: 130,
    unlockedBadgesCount: 4,
    totalSessions: 7,
    avgScore: 84,
    streakDays: 2,
    rankTier: "Silver",
    topBadges: ["Speed Demon", "Pacing Pro", "First Steps"],
    recentBadges: [
      { title: "Speed Demon", points: 75, date: "4 days ago" },
      { title: "First Steps", points: 10, date: "2 weeks ago" },
    ],
    track: "engineering",
  },
]

export function getRankTierBadge(tier: LeaderboardUser["rankTier"]) {
  switch (tier) {
    case "Diamond":
      return { bg: "bg-cyan-500/10", text: "text-cyan-600 dark:text-cyan-400", border: "border-cyan-500/30" }
    case "Platinum":
      return { bg: "bg-purple-500/10", text: "text-purple-600 dark:text-purple-400", border: "border-purple-500/30" }
    case "Gold":
      return { bg: "bg-amber-500/10", text: "text-amber-600 dark:text-amber-400", border: "border-amber-500/30" }
    case "Silver":
      return { bg: "bg-slate-400/10", text: "text-slate-600 dark:text-slate-300", border: "border-slate-400/30" }
    default:
      return { bg: "bg-orange-500/10", text: "text-orange-600 dark:text-orange-400", border: "border-orange-500/30" }
  }
}
