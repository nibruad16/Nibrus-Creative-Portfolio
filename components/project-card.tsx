"use client"

import Link from "next/link"
import type { Project } from "@/lib/data"
import { projectThumb } from "@/lib/projects"
import { Label } from "@/components/editorial"

export function ProjectCard({ project }: { project: Project }) {
  const thumb = projectThumb(project)

  return (
    <Link href={`/projects/${project.slug}`} className="group block">
      <div className="aspect-[4/3] w-full overflow-hidden bg-white/5">
        {thumb.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb.src}
            onError={(e) => {
              if (thumb.fallback && e.currentTarget.src !== thumb.fallback) e.currentTarget.src = thumb.fallback
            }}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/50">No preview</div>
        )}
      </div>
      <div className="mt-3 flex justify-between gap-4">
        <Label className="text-white/80 transition-colors group-hover:text-amber-400">{project.title}</Label>
        <Label className="shrink-0">{project.category}</Label>
      </div>
    </Link>
  )
}
