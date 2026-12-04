"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { projects as staticProjects, type Project } from "@/lib/data"
import { getAllProjectsClient, projectThumb, sortAdsFirst } from "@/lib/projects"
import { Label } from "@/components/editorial"

// Offset two-column layout: each tile's column span, start, top offset and shape, repeating every 6 tiles
const tileLayout = [
  { col: "md:col-start-1 md:col-span-5", media: "aspect-square" },
  { col: "md:col-start-8 md:col-span-5 md:mt-40", media: "aspect-[4/3]" },
  { col: "md:col-start-2 md:col-span-4", media: "aspect-[4/5]" },
  { col: "md:col-start-7 md:col-span-6 md:mt-24", media: "aspect-[4/3]" },
  { col: "md:col-start-1 md:col-span-6", media: "aspect-[4/3]" },
  { col: "md:col-start-8 md:col-span-4 md:mt-32", media: "aspect-square" },
]

export function WorkGrid({ reelSrc, limit = 7 }: { reelSrc?: string; limit?: number }) {
  const [projects, setProjects] = useState<Project[]>(sortAdsFirst(staticProjects))

  useEffect(() => {
    getAllProjectsClient()
      .then((fetched) => setProjects(sortAdsFirst(fetched)))
      .catch(() => {})
  }, [])

  const tiles = projects.slice(0, reelSrc ? limit - 1 : limit)
  const offset = reelSrc ? 1 : 0

  return (
    <div className="grid grid-cols-1 items-start gap-x-6 gap-y-14 md:grid-cols-12">
      {reelSrc ? (
        <figure className={tileLayout[0].col}>
          <div className={`${tileLayout[0].media} overflow-hidden bg-white/5`}>
            <video className="h-full w-full object-cover" src={reelSrc} autoPlay muted loop playsInline aria-label="Showreel" />
          </div>
          <figcaption className="mt-3 flex justify-between gap-4">
            <Label className="text-white/80">Showreel</Label>
            <Label>AI UGC &amp; ads</Label>
          </figcaption>
        </figure>
      ) : null}
      {tiles.map((p, i) => {
        const layout = tileLayout[(i + offset) % tileLayout.length]
        const thumb = projectThumb(p)
        return (
          <Link key={p.slug} href={`/projects/${p.slug}`} className={`group block ${layout.col}`}>
            <div className={`${layout.media} overflow-hidden bg-white/5`}>
              {thumb.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumb.src}
                  onError={(e) => {
                    if (thumb.fallback && e.currentTarget.src !== thumb.fallback) e.currentTarget.src = thumb.fallback
                  }}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : null}
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <Label className="text-white/80 transition-colors group-hover:text-amber-400">{p.title}</Label>
              <Label className="shrink-0">{p.category}</Label>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
