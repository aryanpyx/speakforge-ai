"use client"

import { useState } from "react"
import Link from "next/link"
import { Sparkles, Twitter, Linkedin, Github, Youtube } from "lucide-react"
import { FooterModal } from "@/components/landing/footer-modal"
import { FooterModalType } from "@/lib/footer-modals-data"

interface FooterLinkItem {
  label: string
  href?: string
  modal?: FooterModalType
}

const footerLinks: {
  product: FooterLinkItem[]
  company: FooterLinkItem[]
  resources: FooterLinkItem[]
  legal: FooterLinkItem[]
} = {
  product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Integrations", modal: "integrations" },
    { label: "Changelog", modal: "changelog" },
  ],
  company: [
    { label: "About", modal: "about" },
    { label: "Blog", modal: "blog" },
    { label: "Careers", modal: "careers" },
    { label: "Contact", modal: "contact" },
  ],
  resources: [
    { label: "Documentation", href: "/dashboard/resources" },
    { label: "Help Center", href: "/dashboard/help" },
    { label: "Community", href: "/dashboard/leaderboard" },
    { label: "Templates", href: "/dashboard/resources" },
  ],
  legal: [
    { label: "Privacy Policy", modal: "privacy" },
    { label: "Terms of Service", modal: "terms" },
    { label: "Cookie Policy", modal: "cookies" },
  ],
}

const socialLinks = [
  { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
  { icon: Github, href: "https://github.com/aryanpyx/SpeakForge", label: "GitHub" },
  { icon: Youtube, href: "https://youtube.com", label: "YouTube" },
]

export function Footer() {
  const [activeModal, setActiveModal] = useState<FooterModalType>(null)

  const renderLink = (link: FooterLinkItem) => {
    if (link.modal) {
      return (
        <button
          type="button"
          onClick={() => setActiveModal(link.modal!)}
          className="text-sm text-muted-foreground hover:text-primary transition-colors text-left"
        >
          {link.label}
        </button>
      )
    }

    return (
      <Link
        href={link.href || "#"}
        className="text-sm text-muted-foreground hover:text-primary transition-colors"
      >
        {link.label}
      </Link>
    )
  }

  return (
    <>
      <footer className="bg-muted/30 border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
            {/* Brand */}
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-foreground">SpeakForge</span>
              </Link>
              <p className="text-muted-foreground text-sm max-w-xs mb-6">
                Empowering professionals to master their communication skills with AI-powered training and
                personalized feedback.
              </p>
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="w-10 h-10 rounded-xl bg-muted/60 border border-border/40 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Product</h4>
              <ul className="space-y-3">
                {footerLinks.product.map((link) => (
                  <li key={link.label}>{renderLink(link)}</li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Company</h4>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.label}>{renderLink(link)}</li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Resources</h4>
              <ul className="space-y-3">
                {footerLinks.resources.map((link) => (
                  <li key={link.label}>{renderLink(link)}</li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Legal</h4>
              <ul className="space-y-3">
                {footerLinks.legal.map((link) => (
                  <li key={link.label}>{renderLink(link)}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              {`© ${new Date().getFullYear()} SpeakForge. All rights reserved.`}
            </p>
            <p className="text-sm text-muted-foreground">
              Built for high-stakes interview mastery & acoustic excellence.
            </p>
          </div>
        </div>
      </footer>

      {/* Interactive Modals for Footer Links */}
      <FooterModal modal={activeModal} onClose={() => setActiveModal(null)} />
    </>
  )
}
