import { UPWORK_URL } from "@/lib/site"

const linkClass = "font-mono text-[11px] uppercase tracking-wider text-white/50 transition-colors hover:text-white"

export function Footer() {
  return (
    <footer className="border-t border-white/15">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
        <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
          © {new Date().getFullYear()} Nibru Kefyalew · AI UGC ads for e-commerce brands
        </span>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="/#work" className={linkClass}>Work</a>
          <a href={UPWORK_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>Upwork ↗</a>
          <a href="/#contact" className={linkClass}>Contact</a>
          <a href="#" className={linkClass}>Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
