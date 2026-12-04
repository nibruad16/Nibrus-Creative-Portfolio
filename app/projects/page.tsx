"use client"

import { useMemo, useState, useEffect } from "react"
import { Container, Display, Label } from "@/components/editorial"
import { ProjectCard } from "@/components/project-card"
import { Planet } from "@/components/planet"
import { Input } from "@/components/ui/input"
import { getAllProjectsClient, projectCategories, sortAdsFirst, type Project } from "@/lib/projects"

export default function ProjectsPage() {
  const [active, setActive] = useState<string>("All")
  const [q, setQ] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    setLoading(true)
    try {
      const allProjects = await getAllProjectsClient()
      setProjects(sortAdsFirst(allProjects))
    } catch (error) {
      console.error("Error loading projects:", error)
    } finally {
      setLoading(false)
    }
  }

  const filtered = useMemo(() => {
    const lower = q.trim().toLowerCase()
    return projects.filter((p: any) => {
      const inSearch =
        !lower ||
        String(p.title || "").toLowerCase().includes(lower) ||
        String(p.description || "").toLowerCase().includes(lower)
      const inCategory =
        active === "All" ||
        String((p as any).category || "").toLowerCase() === active.toLowerCase()
      return inSearch && inCategory
    })
  }, [active, q, projects])

  return (
    <main className="relative min-h-screen overflow-x-clip text-white">
      <Container className="relative pt-32 pb-24 md:pt-40">
        <Planet className="pointer-events-none absolute -right-20 top-20 h-56 w-56 opacity-70 md:right-4 md:h-72 md:w-72 md:opacity-90" />
        <div aria-hidden="true" className="moon parallax-near pointer-events-none absolute right-48 top-64 hidden h-14 w-14 md:block" />
        <Label className="relative">Selected work</Label>
        <Display as="h1" className="relative mt-6"><span className="text-nova">All work</span></Display>
        <p className="relative mt-6 mb-12 max-w-xl text-white/70">UGC ads, product videos and AI creative. Filter by category or search.</p>
        {/* Filters */}
        <div className="glass relative mb-10 flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {["All", ...projectCategories(projects)].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={active === c}
                onClick={() => setActive(c)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active === c ? "border-transparent bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow-[0_0_20px_-4px_rgb(176_92_246/0.8)]" : "border-white/15 bg-white/5 text-white/70 hover:border-amber-400/60 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="w-full md:w-80">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects…"
              className="rounded-full border-white/15 bg-white/5 px-4 text-white placeholder:text-white/40 focus-visible:border-amber-400/60 focus-visible:ring-0"
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="text-center py-12 text-white/60">Loading projects...</div>
        ) : (
          <>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p: any) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="mt-8 text-center text-sm text-white/60">
                No projects match your search.
              </div>
            )}
          </>
        )}
      </Container>
    </main>
  )
}
