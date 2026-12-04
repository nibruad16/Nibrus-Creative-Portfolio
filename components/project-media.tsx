"use client"

import { useEffect, useRef, useState } from "react"
import type { Project } from "@/lib/data"
import { projectThumb } from "@/lib/projects"
import { extractYouTubeId } from "@/lib/youtube"

// Players start a little apart so a page full of tiles doesn't load every embed in the same moment
const STAGGER_MS = 300
let lastStart = 0

function nextStartDelay() {
  const now = Date.now()
  lastStart = Math.max(now, lastStart + STAGGER_MS)
  return lastStart - now
}

// Tile media: the thumbnail, with a muted looping YouTube preview that starts playing as soon as
// the page loads (like the showreel)
export function ProjectMedia({ project, className = "" }: { project: Project; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const thumb = projectThumb(project)
  const url = project.type === "video" ? project.youtubeId || project.youtubeUrl || "" : ""
  const videoId = extractYouTubeId(url)
  // Projects added in the admin may have an uploaded video file instead of a YouTube link
  const fileSrc = !videoId && project.type === "video"
    ? project.videos?.find((v) => v.src && !extractYouTubeId(v.src))?.src
    : undefined
  const vertical = url.includes("/shorts/")
  const videoAspect = vertical ? 9 / 16 : 16 / 9

  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el || !videoId) return
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }))
    ro.observe(el)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => ro.disconnect()
    const timer = setTimeout(() => setPlaying(true), nextStartDelay())
    return () => {
      clearTimeout(timer)
      ro.disconnect()
    }
  }, [videoId])

  // Size the player so the video covers the tile (like object-cover), slightly oversized so
  // YouTube's corner logo and title bar are cropped off
  let frame = { width: box.w, height: box.h }
  if (box.w && box.h) {
    const cover = box.w / box.h > videoAspect
      ? { width: box.w, height: box.w / videoAspect }
      : { width: box.h * videoAspect, height: box.h }
    frame = { width: cover.width * 1.15, height: cover.height * 1.15 }
  }

  const params = `autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&cc_load_policy=0`

  const screen = (
    <>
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
      {videoId && playing && box.w ? (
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
      {fileSrc ? (
        <video
          src={fileSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
    </>
  )

  // Vertical ads (Shorts) sit in a phone on a glowing orb; everything else fills a glass card
  if (vertical) {
    return (
      <div className={`glass relative flex items-center justify-center overflow-hidden ${className}`}>
        <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f472b6,#a855f7_45%,#3b0764_80%)] opacity-60 blur-2xl" />
        <div className="relative h-[86%] aspect-[9/19] rounded-[1.6rem] border-[5px] border-black bg-black shadow-[0_20px_50px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/25 transition-transform duration-700 group-hover:-translate-y-1">
          <div ref={ref} className="relative h-full w-full overflow-hidden rounded-[1.25rem] bg-white/5">
            {screen}
          </div>
          <div aria-hidden="true" className="absolute left-1/2 top-1.5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-black" />
        </div>
      </div>
    )
  }

  return (
    <div className={`glass relative p-1.5 ${className}`}>
      <div ref={ref} className="relative h-full w-full overflow-hidden rounded-[0.9rem] bg-white/5">
        {screen}
      </div>
    </div>
  )
}
