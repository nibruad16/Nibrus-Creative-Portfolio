"use client"

import { useEffect, useRef, useState } from "react"

// Counts every number in `value` up from zero the first time it scrolls into view ("100%", "5–10").
// Values that aren't counts, like aspect ratios ("9:16"), are shown as they are.
export function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const countable = /\d/.test(value) && !value.includes(":")
  const [progress, setProgress] = useState(countable ? 0 : 1)

  useEffect(() => {
    const el = ref.current
    if (!el || !countable) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1)
      return
    }
    let frame = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        setProgress(1 - Math.pow(1 - t, 3))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [countable, duration])

  const shown = progress >= 1 ? value : value.replace(/\d+/g, (n) => String(Math.round(Number(n) * progress)))
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}
