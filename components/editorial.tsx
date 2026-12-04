import type React from "react"
import { cn } from "@/lib/utils"

// Building blocks for the editorial layout: big uppercase statements, mono labels, list rows

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 md:px-8", className)}>{children}</div>
}

export function Display({
  as: Tag = "h2",
  className,
  children,
}: {
  as?: "h1" | "h2" | "h3" | "p"
  className?: string
  children: React.ReactNode
}) {
  return (
    <Tag
      className={cn(
        "max-w-4xl text-3xl font-medium uppercase leading-[1.05] tracking-tight text-white md:text-5xl lg:text-6xl",
        className,
      )}
    >
      {children}
    </Tag>
  )
}

export function Label({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("font-mono text-[11px] uppercase tracking-wider text-white/50", className)}>{children}</span>
}

export function ListRow({
  title,
  detail,
  aside,
}: {
  title: string
  detail?: string
  aside?: string
}) {
  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-6 border-t border-white/10 py-4 first:border-t-0 first:pt-2">
      <div>
        <p className="text-sm font-medium uppercase tracking-tight text-white">{title}</p>
        {detail ? <p className="mt-1 max-w-md text-sm text-white/60">{detail}</p> : null}
      </div>
      {aside ? <Label className="pt-0.5 text-right text-amber-300/80">{aside}</Label> : null}
    </li>
  )
}
