"use client"

import Link from "next/link"
import type { Project } from "@/lib/data"
import { ProjectMedia } from "@/components/project-media"
import { Label } from "@/components/editorial"

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.slug}`} className="reveal group block">
      <ProjectMedia project={project} className="aspect-[4/3] w-full" />
      <div className="mt-3 flex justify-between gap-4">
        <Label className="text-white/80 transition-colors group-hover:text-amber-400">{project.title}</Label>
        <Label className="shrink-0">{project.category}</Label>
      </div>
    </Link>
  )
}
