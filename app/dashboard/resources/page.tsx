"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  BookOpen,
  Video,
  FileText,
  Headphones,
  Download,
  ExternalLink,
  Play,
  Clock,
  Star,
  Search,
  Check,
  Copy,
  Share2,
  Sparkles,
  ArrowRight,
  Eye,
  UserCheck,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { REAL_RESOURCES, ResourceItem } from "@/lib/resources-data"

const categories = [
  { id: "all", label: "All Resources" },
  { id: "guide", label: "Guides" },
  { id: "video", label: "Videos" },
  { id: "template", label: "Templates" },
  { id: "podcast", label: "Podcasts" },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 },
}

export default function ResourcesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null)
  const [copied, setCopied] = useState(false)

  const filteredResources = REAL_RESOURCES.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.category.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory =
      activeCategory === "all" || resource.type === activeCategory
    return matchesSearch && matchesCategory
  })

  const featuredResources = REAL_RESOURCES.filter((r) => r.featured)

  const handleCopyContent = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownloadFile = (fileName: string, content: string) => {
    if (typeof window === "undefined") return
    const element = document.createElement("a")
    const file = new Blob([content], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = fileName
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const getTypeIcon = (type: ResourceItem["type"]) => {
    switch (type) {
      case "video":
        return Video
      case "template":
        return Download
      case "podcast":
        return Headphones
      default:
        return FileText
    }
  }

  const getActionButtonLabel = (type: ResourceItem["type"]) => {
    switch (type) {
      case "video":
        return "Watch Video"
      case "template":
        return "View & Copy"
      case "podcast":
        return "Listen Now"
      default:
        return "Read Guide"
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Learning Resources
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Curated guides, video breakdowns, ATS templates, and voice masterclasses
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search guides, templates, scripts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 rounded-xl border-border bg-card"
          />
        </div>
      </motion.div>

      {/* Featured Resources */}
      {searchQuery.trim() === "" && activeCategory === "all" && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
            <h2 className="text-lg font-semibold text-foreground">
              Featured Resources
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {featuredResources.map((resource) => {
              const IconComponent = getTypeIcon(resource.type)
              return (
                <motion.div
                  key={resource.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card
                    onClick={() => setSelectedResource(resource)}
                    className="h-full border-border hover:border-primary/40 hover:shadow-lg transition-all cursor-pointer group bg-card flex flex-col justify-between"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <IconComponent className="w-5 h-5 text-primary" />
                        </div>
                        <Badge
                          variant="secondary"
                          className="capitalize text-xs rounded-lg"
                        >
                          {resource.type}
                        </Badge>
                      </div>
                      <CardTitle className="text-base font-semibold mt-3 group-hover:text-primary transition-colors">
                        {resource.title}
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {resource.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{resource.duration}</span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-500 font-medium">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{resource.rating}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </motion.section>
      )}

      {/* Categorized Filter Tabs */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveCategory(category.id)}
                className={`rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  activeCategory === category.id
                    ? "gradient-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {category.label}
              </Button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground hidden sm:inline-block">
            {filteredResources.length} available
          </span>
        </div>

        {/* Resources Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredResources.map((resource) => {
            const IconComponent = getTypeIcon(resource.type)
            return (
              <motion.div key={resource.id} variants={itemVariants}>
                <Card
                  onClick={() => setSelectedResource(resource)}
                  className="h-full border-border hover:border-primary/40 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between bg-card"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <IconComponent className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <Badge variant="outline" className="text-xs capitalize rounded-lg">
                        {resource.type}
                      </Badge>
                    </div>
                    <CardTitle className="text-base font-semibold mt-3 group-hover:text-primary transition-colors leading-snug">
                      {resource.title}
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {resource.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{resource.duration}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs px-2 gap-1 text-primary hover:text-primary/80 font-medium"
                      >
                        {getActionButtonLabel(resource.type)}
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {filteredResources.length === 0 && (
          <div className="text-center py-16 bg-muted/20 rounded-2xl border border-dashed border-border">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
            <h3 className="text-base font-semibold text-foreground">
              No matching resources
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Try changing your search term or category filters.
            </p>
          </div>
        )}
      </motion.section>

      {/* Interactive Resource Reader / Viewer Dialog */}
      <Dialog
        open={!!selectedResource}
        onOpenChange={(open) => {
          if (!open) setSelectedResource(null)
        }}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-2xl">
          {selectedResource && (
            <div className="space-y-6">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="capitalize text-xs">
                    {selectedResource.type}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {selectedResource.category}
                  </Badge>
                  <span className="text-xs text-muted-foreground ml-auto flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedResource.duration}
                  </span>
                </div>
                <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">
                  {selectedResource.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground mt-1">
                  Authored by {selectedResource.author} • Rated {selectedResource.rating}★ ({selectedResource.reviewsCount} reviews)
                </DialogDescription>
              </DialogHeader>

              {/* Video Embed if applicable */}
              {selectedResource.youtubeId && (
                <div className="aspect-video w-full rounded-xl overflow-hidden border border-border bg-black shadow-md">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${selectedResource.youtubeId}?autoplay=0`}
                    title={selectedResource.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              {/* Action Bar for Templates */}
              {selectedResource.downloadContent && (
                <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20 items-center justify-between">
                  <div className="text-xs font-medium text-foreground">
                    Directly copy or download this template for your personal use:
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopyContent(selectedResource.downloadContent!)}
                      className="text-xs h-8 gap-1.5 rounded-lg"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Template
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        handleDownloadFile(
                          selectedResource.downloadFileName || "resource.md",
                          selectedResource.downloadContent!
                        )
                      }
                      className="text-xs h-8 gap-1.5 rounded-lg gradient-primary text-primary-foreground"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download .md
                    </Button>
                  </div>
                </div>
              )}

              {/* Resource Body Content */}
              <div className="prose prose-sm dark:prose-invert max-w-none text-foreground leading-relaxed whitespace-pre-line border-t border-border pt-4">
                {selectedResource.content}
              </div>

              {/* Download Content Box if present */}
              {selectedResource.downloadContent && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Raw Template Preview:
                  </p>
                  <pre className="p-4 rounded-xl bg-muted/60 text-foreground text-xs font-mono overflow-x-auto max-h-64 border border-border">
                    {selectedResource.downloadContent}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
