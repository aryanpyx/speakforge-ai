"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  FooterModalType,
  CHANGELOG_ITEMS,
  INTEGRATIONS_LIST,
  BLOG_POSTS,
  CAREER_POSITIONS,
} from "@/lib/footer-modals-data"
import {
  Sparkles,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Send,
  Mail,
  Briefcase,
  Layers,
  FileText,
  Shield,
  BookOpen,
} from "lucide-react"

interface FooterModalProps {
  modal: FooterModalType
  onClose: () => void
}

export function FooterModal({ modal, onClose }: FooterModalProps) {
  const [activeBlogId, setActiveBlogId] = useState<number | null>(null)
  const [contactSent, setContactSent] = useState(false)
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" })

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactForm.name || !contactForm.email) return
    setContactSent(true)
    setTimeout(() => {
      setContactSent(false)
      setContactForm({ name: "", email: "", message: "" })
      onClose()
    }, 2500)
  }

  return (
    <Dialog open={modal !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-2xl bg-card/95 backdrop-blur-xl border border-border shadow-2xl">
        {/* 1. INTEGRATIONS MODAL */}
        {modal === "integrations" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Layers className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">
                    Connected Integrations & Tech Stack
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    SpeakForge is powered by best-in-class real-time voice, database, and machine learning infrastructure.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-4 mt-4">
              {INTEGRATIONS_LIST.map((item) => (
                <div
                  key={item.name}
                  className="p-5 rounded-2xl bg-muted/30 border border-border hover:border-primary/40 transition-colors space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-foreground text-base">{item.name}</h4>
                      <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                        {item.category}
                      </Badge>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-0.5 rounded-md bg-background border border-border text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. CHANGELOG MODAL */}
        {modal === "changelog" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">Product Changelog</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    See what’s new, improved, and recently shipped in SpeakForge.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-6 mt-4">
              {CHANGELOG_ITEMS.map((item, idx) => (
                <div
                  key={item.version}
                  className={`relative pl-6 border-l-2 ${
                    idx === 0 ? "border-primary" : "border-border"
                  } space-y-2 pb-4`}
                >
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary" />
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg text-foreground">{item.version}</span>
                    <Badge variant={idx === 0 ? "default" : "secondary"} className="text-xs">
                      {item.badge}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{item.date}</span>
                  </div>
                  <h4 className="font-semibold text-foreground text-sm">{item.title}</h4>
                  <ul className="space-y-1.5 pt-1">
                    {item.features.map((f, i) => (
                      <li key={i} className="text-xs sm:text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary font-bold">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. ABOUT MODAL */}
        {modal === "about" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">About SpeakForge</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    Empowering ambitious candidates to conquer interview anxiety through deliberate practice.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 text-sm text-muted-foreground leading-relaxed mt-2">
              <p>
                SpeakForge was founded on a simple realization: high-stakes interviews are not a test of your raw
                intelligence; they are an acoustic and cognitive performance. Many brilliant software engineers,
                product visionaries, and executives struggle simply because they lack a risk-free environment to get
                realistic repetitions with instant acoustic feedback.
              </p>
              <p>
                By fusing Agora’s sub-200ms WebRTC audio pipeline, real-time vocal telemetry (words per minute,
                acoustic hesitations, filler words), and adaptive AI interview agents, SpeakForge provides the ultimate
                flight simulator for your career.
              </p>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                <div className="p-4 rounded-xl bg-muted/40 text-center">
                  <div className="text-2xl font-bold text-primary">50,000+</div>
                  <div className="text-xs text-muted-foreground mt-1">Practice Sessions</div>
                </div>
                <div className="p-4 rounded-xl bg-muted/40 text-center">
                  <div className="text-2xl font-bold text-primary">95%</div>
                  <div className="text-xs text-muted-foreground mt-1">Offer Success Rate</div>
                </div>
                <div className="p-4 rounded-xl bg-muted/40 text-center">
                  <div className="text-2xl font-bold text-primary">35+</div>
                  <div className="text-xs text-muted-foreground mt-1">Countries Supported</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. BLOG MODAL */}
        {modal === "blog" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">SpeakForge Masterclass Blog</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    Proven frameworks, vocal science, and strategies from tech leaders.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {activeBlogId ? (
              (() => {
                const post = BLOG_POSTS.find((p) => p.id === activeBlogId)!
                return (
                  <div className="space-y-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveBlogId(null)}
                      className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      ← Back to all articles
                    </Button>
                    <div>
                      <Badge variant="outline" className="mb-2 text-xs border-primary/30 text-primary">
                        {post.category}
                      </Badge>
                      <h3 className="text-xl font-bold text-foreground">{post.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{post.date}</span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-muted/30 border border-border whitespace-pre-line text-sm text-muted-foreground leading-relaxed">
                      {post.content}
                    </div>
                  </div>
                )
              })()
            ) : (
              <div className="grid gap-4 mt-4">
                {BLOG_POSTS.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => setActiveBlogId(post.id)}
                    className="p-5 rounded-2xl bg-muted/30 border border-border hover:border-primary/50 cursor-pointer transition-all hover:bg-muted/50 group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                        {post.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{post.readTime}</span>
                    </div>
                    <h4 className="font-semibold text-foreground text-base group-hover:text-primary transition-colors">
                      {post.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 line-clamp-2">
                      {post.snippet}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-primary font-medium mt-3">
                      <span>Read article</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. CAREERS MODAL */}
        {modal === "careers" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">Careers at SpeakForge</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    Help us build the future of AI communication and vocal coaching.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-4 mt-4">
              {CAREER_POSITIONS.map((job) => (
                <div
                  key={job.title}
                  className="p-5 rounded-2xl bg-muted/30 border border-border hover:border-primary/40 transition-colors space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-foreground text-base">{job.title}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span>{job.department}</span>
                        <span>•</span>
                        <span>{job.location}</span>
                        <span>•</span>
                        <span className="text-primary font-medium">{job.type}</span>
                      </div>
                    </div>
                    <a
                      href={`mailto:careers@speakforge.ai?subject=Application for ${encodeURIComponent(
                        job.title
                      )}`}
                    >
                      <Button size="sm" className="rounded-xl text-xs gap-1.5">
                        Apply Now
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </a>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground">{job.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. CONTACT MODAL */}
        {modal === "contact" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">Contact SpeakForge</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    Have questions, enterprise inquiries, or feedback? We’d love to hear from you.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {contactSent ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                <h4 className="text-lg font-bold text-foreground">Message Sent Successfully!</h4>
                <p className="text-sm text-muted-foreground">
                  Thank you for reaching out. Our support engineering team will reply to your email within 2 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4 mt-2">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Your Name</label>
                    <Input
                      placeholder="e.g. Alex Morgan"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Email Address</label>
                    <Input
                      type="email"
                      placeholder="alex@company.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                      className="rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">How can we help you?</label>
                  <Textarea
                    placeholder="Tell us about your team, question, or inquiry..."
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    required
                    className="rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">Direct email: support@speakforge.ai</span>
                  <Button type="submit" className="rounded-xl gap-2 gradient-primary text-primary-foreground">
                    <Send className="w-4 h-4" />
                    Send Message
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* 7. PRIVACY POLICY MODAL */}
        {modal === "privacy" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">Privacy Policy</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    Last updated: September 2026. Your voice, biometric telemetry, and data privacy are paramount.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 text-xs sm:text-sm text-muted-foreground leading-relaxed divide-y divide-border">
              <div className="pt-2">
                <h4 className="font-bold text-foreground text-sm mb-1">1. Voice Data & Ephemeral Processing</h4>
                <p>
                  SpeakForge processes voice audio streams in real time via WebRTC and local Web Speech APIs. Voice
                  audio buffers are analyzed ephemerally in memory to calculate speaking rate (WPM) and filler words. We
                  do not sell your audio, and voice recordings are never shared with third-party advertising networks.
                </p>
              </div>
              <div className="pt-3">
                <h4 className="font-bold text-foreground text-sm mb-1">2. Data Security & Storage</h4>
                <p>
                  All interview session metadata (scores, timestamps, transcripts) are encrypted in transit via TLS 1.3
                  and at rest using Supabase PostgreSQL databases with Row-Level Security (RLS). You maintain full
                  ownership of your data.
                </p>
              </div>
              <div className="pt-3">
                <h4 className="font-bold text-foreground text-sm mb-1">3. GDPR & CCPA Compliance</h4>
                <p>
                  You have the right to inspect, export, or permanently delete all your stored sessions and profile
                  records at any time from your Account Settings.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 8. TERMS OF SERVICE MODAL */}
        {modal === "terms" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">Terms of Service</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    Last updated: September 2026. Please read these terms carefully before using SpeakForge.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 text-xs sm:text-sm text-muted-foreground leading-relaxed divide-y divide-border">
              <div className="pt-2">
                <h4 className="font-bold text-foreground text-sm mb-1">1. Educational & Coaching Disclaimer</h4>
                <p>
                  SpeakForge provides AI-assisted mock interview simulations and communication analytics for training
                  purposes only. While our guidance is grounded in industry practices, we do not guarantee specific
                  employment offers or hiring outcomes.
                </p>
              </div>
              <div className="pt-3">
                <h4 className="font-bold text-foreground text-sm mb-1">2. User Conduct & Acceptable Use</h4>
                <p>
                  You agree not to use SpeakForge to record unauthorized third parties, transmit abusive or illegal
                  speech, or reverse engineer proprietary vocal telemetry models.
                </p>
              </div>
              <div className="pt-3">
                <h4 className="font-bold text-foreground text-sm mb-1">3. Subscriptions & Cancellations</h4>
                <p>
                  Free tiers provide full access to practice modes. Premium subscriptions can be canceled at any time
                  via the Settings billing panel with zero hidden penalties.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 9. COOKIE POLICY MODAL */}
        {modal === "cookies" && (
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/15 text-primary">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-bold text-foreground">Cookie & Local Storage Policy</DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1">
                    How SpeakForge uses functional cookies and browser storage.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 text-xs sm:text-sm text-muted-foreground leading-relaxed divide-y divide-border">
              <div className="pt-2">
                <h4 className="font-bold text-foreground text-sm mb-1">1. Strictly Necessary Cookies</h4>
                <p>
                  We only utilize secure, encrypted HTTP-only cookies generated by Supabase Authentication to maintain
                  your active login session across dashboard pages.
                </p>
              </div>
              <div className="pt-3">
                <h4 className="font-bold text-foreground text-sm mb-1">2. Local Storage Preferences</h4>
                <p>
                  We store your UI theme preference (Light / Dark / System), audio chime volume, and offline session
                  backups in your browser's local storage. We do NOT use invasive cross-site tracking or third-party
                  advertising cookies.
                </p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
