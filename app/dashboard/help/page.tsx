"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  BookOpen, Mic, BarChart3, MessageSquare, Search,
  ChevronDown, ChevronRight, ExternalLink, Mail,
  HelpCircle, Sparkles, PlayCircle, FileText, Video
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const categories = [
  { label: "Getting Started", icon: Sparkles, count: 8, color: "text-violet-500 bg-violet-500/10" },
  { label: "Practice Sessions", icon: Mic, count: 12, color: "text-blue-500 bg-blue-500/10" },
  { label: "Analytics & Progress", icon: BarChart3, count: 6, color: "text-emerald-500 bg-emerald-500/10" },
  { label: "AI Coach", icon: MessageSquare, count: 9, color: "text-amber-500 bg-amber-500/10" },
]

const faqs = [
  {
    q: "How does the AI speaking coach work?",
    a: "Our AI coach analyzes your speech in real-time using advanced natural language processing. It evaluates your pacing, tone, clarity, filler word usage, and overall confidence. After each session, you receive detailed feedback with actionable suggestions to improve.",
  },
  {
    q: "How do I start a practice session?",
    a: "Navigate to the Practice page from the sidebar. Choose a scenario (job interview, presentation, casual conversation), grant microphone access, and click 'Start Session'. The AI will guide you through the exercise and provide live feedback.",
  },
  {
    q: "Can I track my progress over time?",
    a: "Absolutely! The Analytics page shows your improvement across all metrics — confidence score, speaking pace, clarity, and more — with charts covering daily, weekly, and monthly progress.",
  },
  {
    q: "What languages does SpeakForge support?",
    a: "SpeakForge currently supports English (US & UK), Spanish, French, German, Japanese, and Mandarin Chinese. You can change your language preference in Settings → Audio & Voice.",
  },
  {
    q: "How do achievements work?",
    a: "Achievements are unlocked by hitting milestones — completing your first session, maintaining a 7-day streak, reaching a confidence score above 90%, and much more. Visit the Achievements page to see your progress.",
  },
  {
    q: "Is my voice data stored?",
    a: "By default, session audio is processed in real-time and not permanently stored. You can opt in to data sharing in Settings → Privacy & Data to help improve the AI model. We never share personal data with third parties.",
  },
  {
    q: "How do I cancel my subscription?",
    a: "Go to Settings → Billing & Subscription and click 'Cancel Plan'. Your access continues until the end of your current billing period. You won't be charged again after cancellation.",
  },
]

const resources = [
  { title: "Quick Start Guide", type: "PDF", icon: FileText, time: "5 min read" },
  { title: "Introduction to Voice Training", type: "Video", icon: Video, time: "8 min watch" },
  { title: "Mastering Public Speaking", type: "Article", icon: BookOpen, time: "12 min read" },
  { title: "AI Coach Tutorial", type: "Video", icon: PlayCircle, time: "6 min watch" },
]

export default function HelpPage() {
  const [search, setSearch] = useState("")
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const filteredFaqs = faqs.filter(
    f =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto">
          <HelpCircle className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">How can we help?</h1>
        <p className="text-muted-foreground">Search our knowledge base or browse categories below</p>

        {/* Search */}
        <div className="relative max-w-lg mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search for answers..."
            className="pl-11 h-12 rounded-xl text-base"
          />
        </div>
      </div>

      {/* Categories */}
      {!search && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-base font-semibold text-foreground mb-4">Browse by Category</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.label}
                className="flex flex-col gap-3 p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all text-left group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.color}`}>
                  <cat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{cat.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{cat.count} articles</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* FAQ */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-base font-semibold text-foreground mb-4">
          {search ? `Results for "${search}"` : "Frequently Asked Questions"}
        </h2>

        {filteredFaqs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <HelpCircle className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No results found. Try a different search term.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((faq, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex items-center justify-between w-full p-5 text-left hover:bg-muted/30 transition-colors"
                >
                  <span className="font-medium text-foreground pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Separator />
                      <p className="p-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Resources */}
      {!search && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-base font-semibold text-foreground mb-4">Featured Resources</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {resources.map((r, i) => (
              <button
                key={i}
                className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <r.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{r.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">{r.type}</Badge>
                    <span className="text-xs text-muted-foreground">{r.time}</span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Contact Support */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-border bg-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
      >
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
          <Mail className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-foreground">Still need help?</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Our support team typically responds within 2 hours on business days.
          </p>
        </div>
        <Button className="shrink-0">
          <Mail className="w-4 h-4 mr-2" />
          Contact Support
        </Button>
      </motion.div>
    </div>
  )
}
