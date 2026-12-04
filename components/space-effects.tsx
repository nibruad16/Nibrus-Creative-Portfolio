"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

// Site-wide motion: shooting stars, a cursor spotlight with mouse parallax (desktop), and
// scroll reveals for every element marked .reveal
export function SpaceEffects() {
  const glow = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // Cursor spotlight + parallax variables (--mx / --my run from -1 to 1)
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const root = document.documentElement
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        root.style.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        root.style.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
        if (glow.current) {
          glow.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
          glow.current.style.opacity = "1"
        }
      })
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Scroll reveals; re-scan on navigation and when content (like the work grid) arrives later
  useEffect(() => {
    const root = document.documentElement
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    root.classList.add("js-reveal")
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    )
    const scan = () => document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [pathname])

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <span className="shooting-star" />
        <span className="shooting-star" />
        <span className="shooting-star" />
      </div>
      <div ref={glow} aria-hidden="true" className="cursor-glow hidden opacity-0 md:block" />
    </>
  )
}
