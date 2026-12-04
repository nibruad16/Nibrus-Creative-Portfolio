"use client"

import { useEffect, useState } from "react"
import { ProjectCard } from "./project-card"
import { Button } from "./ui/button"
import Link from "next/link"
import { projects as staticProjects, type Project } from "@/lib/data"
import { getAllProjectsClient, projectCategories, sortAdsFirst } from "@/lib/projects"

export function ProjectsGridClient() {
  const [allProjects, setAllProjects] = useState<Project[]>(sortAdsFirst(staticProjects))
  const [active, setActive] = useState("All")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllProjectsClient()
      .then((fetched) => {
        setAllProjects(sortAdsFirst(fetched))
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  const shown = active === "All" ? allProjects : allProjects.filter((p) => p.category === active)

  return (
    <div suppressHydrationWarning>
      <div className="mb-6 flex flex-wrap gap-2">
        {["All", ...projectCategories(allProjects)].map((c) => (
          <Button
            key={c}
            variant={active === c ? "default" : "secondary"}
            size="sm"
            className={active === c ? "bg-amber-400 text-black hover:bg-amber-300" : ""}
            onClick={() => setActive(c)}
          >
            {c}
          </Button>
        ))}
      </div>
      {loading ? (
        <div className="text-center py-8 text-white/60">Loading projects...</div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
          <div className="mt-8 flex">
            <Button asChild variant="secondary">
              <Link href="/projects">Browse all projects</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
