"use client"

import { useState } from "react"

const fieldClass =
  "w-full border-0 border-b border-white/25 bg-transparent px-0 py-3 text-white placeholder:text-white/35 focus:border-amber-400 focus:outline-none focus:ring-0"
const labelClass = "font-mono text-[11px] uppercase tracking-wider text-white/50"

// No email service is configured, so the inquiry opens in the visitor's email app, addressed to `email`
export function ContactForm({ email = "nibruad16@gmail.com" }: { email?: string }) {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")

  return (
    <form
      action={(formData) => {
        const field = (name: string) => String(formData.get(name) ?? "").trim()
        const subject = `Ad inquiry: ${field("subject")}`
        const body = `Name: ${field("name")}\nEmail: ${field("email")}\nProduct link: ${field("subject")}\n\n${field("message")}`
        try {
          window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
          setStatus("success")
        } catch {
          setStatus("error")
        }
      }}
      className="space-y-8"
    >
      <div className="grid gap-8 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>Your name</span>
          <input name="name" required placeholder="Your name" className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input name="email" type="email" required placeholder="you@brand.com" className={fieldClass} />
        </label>
      </div>
      <label className="block">
        <span className={labelClass}>Product link</span>
        <input name="subject" required placeholder="https://yourstore.com/products/…" className={fieldClass} />
      </label>
      <label className="block">
        <span className={labelClass}>About your customer and ads</span>
        <textarea
          name="message"
          required
          rows={4}
          placeholder="Who buys it, where you run ads (Meta, TikTok), what is already working, timeline…"
          className={`${fieldClass} resize-none`}
        />
      </label>

      <div className="flex flex-wrap items-center gap-6">
        <button
          type="submit"
          className="rounded-full bg-white px-6 py-3 font-mono text-xs uppercase tracking-wider text-black transition-colors hover:bg-amber-400"
        >
          Send via email →
        </button>
        {status === "success" && (
          <p className="text-sm text-white/70">Your email app should open with the message ready. If it didn&apos;t, email {email}.</p>
        )}
        {status === "error" && <p className="text-sm text-red-400">Couldn&apos;t open your email app. Please email {email}.</p>}
      </div>
    </form>
  )
}
