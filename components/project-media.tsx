"use client"

import { useEffect, useRef, useState } from "react"
import type { Project } from "@/lib/data"
import { projectThumb } from "@/lib/projects"
import { extractYouTubeId } from "@/lib/youtube"

// At most MAX_PLAYING previews run at once: the visible tiles closest to the middle of the screen
const MAX_PLAYING = 3
const candidates = new Map<HTMLElement, (playing: boolean) => void>()
let frameRequested = false

function pickPlaying() {
  frameRequested = false
  const mid = window.innerHeight / 2
  const ranked = [...candidates.keys()].sort((a, b) => {
    const ra = a.getBoundingClientRect()
    const rb = b.getBoundingClientRect()
    return Math.abs(ra.top + ra.height / 2 - mid) - Math.abs(rb.top + rb.height / 2 - mid)
  })
  ranked.forEach((el, i) => candidates.get(el)?.(i < MAX_PLAYING))
}

function schedulePick() {
  if (frameRequested) return
  frameRequested = true
  requestAnimationFrame(pickPlaying)
}

if (typeof window !== "undefined") {
  window.addEventListener("scroll", () => candidates.size && schedulePick(), { passive: true })
}

// Tile media: the thumbnail, plus a muted looping YouTube preview that plays while the tile is
// mostly on screen (like the showreel) and is removed again when it scrolls away
export function ProjectMedia({ project, className = "" }: { project: Project; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const thumb = projectThumb(project)
  const url = project.type === "video" ? project.youtubeId || project.youtubeUrl || "" : ""
  const videoId = extractYouTubeId(url)
  const videoAspect = url.includes("/shorts/") ? 9 / 16 : 16 / 9

  const [inView, setInView] = useState(false)
  const [ready, setReady] = useState(false)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el || !videoId) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) candidates.set(el, setInView)
        else {
          candidates.delete(el)
          setInView(false)
        }
        schedulePick()
      },
      { threshold: 0.6 },
    )
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }))
    io.observe(el)
    ro.observe(el)
    return () => {
      io.disconnect()
      ro.disconnect()
      candidates.delete(el)
      schedulePick()
    }
  }, [videoId])

  useEffect(() => {
    if (!inView) setReady(false)
  }, [inView])

  // Size the player so the video covers the tile (like object-cover), slightly oversized so
  // YouTube's corner logo and title bar are cropped off
  let frame = { width: box.w, height: box.h }
  if (box.w && box.h) {
    const cover = box.w / box.h > videoAspect
      ? { width: box.w, height: box.w / videoAspect }
      : { width: box.h * videoAspect, height: box.h }
    frame = { width: cover.width * 1.15, height: cover.height * 1.15 }
  }

  const params = `autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1`

  return (
    <div ref={ref} className={`relative overflow-hidden bg-white/5 ${className}`}>
      {thumb.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb.src}
          onError={(e) => {
            if (thumb.fallback && e.currentTarget.src !== thumb.fallback) e.currentTarget.src = thumb.fallback
          }}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : null}
      {videoId && inView && box.w ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
          title={project.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          tabIndex={-1}
          aria-hidden="true"
          onLoad={() => setTimeout(() => setReady(true), 1800)}
          style={{ width: frame.width, height: frame.height }}
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      ) : null}
    </div>
  )
}
