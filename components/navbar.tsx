"use client"

import Image from "next/image"
import Link from "next/link"
import { UPWORK_URL } from "@/lib/site"

const navItems = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#services", label: "Services", desktopOnly: true },
  { href: "/#reviews", label: "Reviews", desktopOnly: true },
  { href: "/tools", label: "Tools", desktopOnly: true },
  { href: "/#contact", label: "Contact" },
]

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#05030c]/70 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/#home" className="inline-flex items-center gap-2">
          <span className="avatar-ring">
            <Image
              src="/profile-nibru.jpg"
              alt="Nibru Kefyalew"
              width={24}
              height={24}
              className="rounded-full border border-[#05030c]"
              priority
            />
          </span>
          <span className="font-mono text-xs uppercase tracking-wider text-white">Nibru Kefyalew</span>
        </Link>

        <div className="flex items-center gap-4 md:gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`font-mono text-[11px] uppercase tracking-wider text-white/60 transition-colors hover:text-white ${item.desktopOnly ? "hidden md:inline" : ""}`}
            >
              {item.label}
            </Link>
          ))}
          <a
            href={UPWORK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden font-mono text-[11px] uppercase tracking-wider text-amber-400 hover:text-amber-300 sm:inline"
          >
            Hire me ↗
          </a>
        </div>
      </nav>
    </header>
  )
}
