"use client"

import { useMemo, useState, useEffect } from "react"
import { Container, Display, Label } from "@/components/editorial"
import { ProjectCard } from "@/components/project-card"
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
    <main className="min-h-screen bg-black text-white">
      <Container className="pt-32 pb-24 md:pt-40">
        <Label>Selected work</Label>
        <Display as="h1" className="mt-6">All work</Display>
        <p className="mt-6 mb-12 max-w-xl text-white/70">UGC ads, product videos and AI creative. Filter by category or search.</p>
        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {["All", ...projectCategories(projects)].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={active === c}
                onClick={() => setActive(c)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active === c ? "border-white bg-white text-black" : "border-white/25 text-white/70 hover:border-white/60 hover:text-white"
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
              className="rounded-none border-0 border-b border-white/25 bg-transparent px-0 text-white placeholder:text-white/40 focus-visible:ring-0"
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
