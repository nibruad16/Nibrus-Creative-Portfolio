import type React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { ContactForm } from "@/components/contact-form"
import { Container, Display, Label, ListRow } from "@/components/editorial"
import { WorkGrid } from "@/components/work-grid"
import { Planet } from "@/components/planet"
import { CountUp } from "@/components/count-up"
import { getSiteProjects } from "@/lib/project-source"
import {
  UPWORK_URL,
  niches,
  offers,
  packages,
  processSteps,
  proofStats,
  siteCopy,
  testimonials,
  tools,
} from "@/lib/site"

// Force dynamic rendering to always fetch fresh settings
export const dynamic = 'force-dynamic'
export const revalidate = 0


// Fetch settings from API
async function getSettings() {
  try {
    // Determine base URL based on environment
    let baseUrl = ''

    if (typeof window === 'undefined') {
      // Server-side rendering
      if (process.env.NODE_ENV === 'production') {
        // Production: use deployed URL (Netlify provides URL env var)
        baseUrl = process.env.URL ||
          (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')
      } else {
        // Development
        baseUrl = 'http://localhost:3000'
      }
    }
    // Client-side: use relative URL (empty string)

    const res = await fetch(`${baseUrl}/api/settings`, {
      cache: 'no-store',
      next: { revalidate: 0 }
    })

    if (!res.ok) {
      console.error('Failed to fetch settings:', res.status)
      return null
    }

    return await res.json()
  } catch (error) {
    console.error('Error fetching settings:', error)
    return null
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()

  return {
    title: settings?.site_title || siteCopy.title,
    description: settings?.site_description || siteCopy.description,
  }
}

const REEL_SRC = "https://res.cloudinary.com/dbdwavjez/video/upload/q_auto,f_auto,w_960/v1755177584/FIna_480_hero_bbn0ck.mp4"

export default async function Page() {
  const [settings, projects] = await Promise.all([getSettings(), getSiteProjects()])
  const heroTitle: string = settings?.hero_title || "Nibru Kefyalew. AI UGC ad creative for e-commerce brands."
  // Show the name in gradient when the title starts with it ("Nibru Kefyalew. ...")
  const nameMatch = heroTitle.match(/^([^.]{2,40}\.)\s+(.*)$/)
  const email = settings?.contact_email || 'nibruad16@gmail.com'

  return (
    <main className="relative min-h-screen overflow-x-clip text-white">
      {/* Opening statement, beside a glowing planet */}
      <Container className="relative pt-32 pb-16 md:pt-40 md:pb-24">
        <Planet className="pointer-events-none absolute -right-24 top-16 h-72 w-72 opacity-60 sm:-right-10 sm:h-96 sm:w-96 md:right-4 md:top-24 md:h-80 md:w-80 md:opacity-90 lg:right-0 lg:h-[30rem] lg:w-[30rem] lg:opacity-100" />
        <header id="home" className="hero-enter relative">
          <Label>{siteCopy.heroBadge}</Label>
          <Display as="h1" className="mt-6 max-w-4xl">
            {nameMatch ? (
              <>
                <span className="text-nova">{nameMatch[1]}</span> {nameMatch[2]}
              </>
            ) : heroTitle}
          </Display>
          <p className="mt-6 max-w-xl text-base text-white/70 md:text-lg">
            {settings?.hero_subtitle || siteCopy.heroSubtitle}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="#contact" className="btn-nova">
              Get 3 free ad angles →
            </Link>
            <Link href="#work" className="font-mono text-xs uppercase tracking-wider text-white/80 underline-offset-4 hover:text-amber-300 hover:underline">
              See the ads ↓
            </Link>
          </div>
        </header>
      </Container>

      {/* Selected work */}
      <Container className="pb-24 md:pb-32">
        <section id="work" aria-label="Selected work">
          <WorkGrid projects={projects} reelSrc={settings?.hero_video_url || REEL_SRC} />
          <div className="mt-16">
            <Link href="/projects" className="font-mono text-xs uppercase tracking-wider text-white/70 underline-offset-4 hover:text-white hover:underline">
              All work →
            </Link>
          </div>
        </section>
      </Container>

      {/* Second statement + proof */}
      <Container className="divider-nova relative py-24 md:py-32">
        <div aria-hidden="true" className="moon parallax-near pointer-events-none absolute right-6 top-16 h-20 w-20 md:right-16 md:h-28 md:w-28" />
        <div aria-hidden="true" className="orb orb-violet -left-40 top-10 h-96 w-96" />
        <section id="approach" className="relative">
          <Display className="reveal pr-24 md:pr-40">
            I turn your customers&apos; words into <span className="text-nova">ads you can test this week.</span>
          </Display>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
            {settings?.about_description || "I start with your customers' words and your competitors' ads, write the angles and hooks, then produce the variations through my own AI production pipeline. That's how I deliver volume without cutting quality."}
          </p>
          <dl className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
            {proofStats.map((s, i) => (
              <div key={s.label} className="glass reveal p-5 md:p-6" style={{ "--i": i } as React.CSSProperties}>
                <dt><Label>{s.label}</Label></dt>
                <dd className="mt-3 bg-gradient-to-r from-amber-300 to-pink-400 bg-clip-text text-3xl text-transparent font-medium tracking-tight md:text-4xl"><CountUp value={s.value} /></dd>
              </div>
            ))}
          </dl>
        </section>
      </Container>

      {/* Portrait + lists */}
      <Container className="relative py-24 md:py-32">
        <div aria-hidden="true" className="orb orb-pink -right-40 top-1/3 h-[28rem] w-[28rem]" />
        <section id="about" className="relative grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="relative">
              <div aria-hidden="true" className="planet-ring absolute -inset-[12%] opacity-70" style={{ transform: "rotate(-12deg) scaleY(0.35)" }} />
              <div className="glass reveal relative p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/me-portrait.jpg" alt="Nibru Kefyalew" className="aspect-[4/5] w-full rounded-[0.9rem] object-cover" loading="lazy" />
              </div>
            </div>
            <p className="mt-4 text-sm text-white/70">
              {settings?.about_title || "Creative strategist and software engineer."} 27 Upwork projects, 100% Job Success, including a year-long video partnership (100+ hours).
            </p>
            <div className="mt-6 space-y-2">
              <Label className="block">Brands · {niches.join(", ")}</Label>
              <Label className="block">Tools · {tools.join(", ")}</Label>
            </div>
          </div>

          <div id="services" className="space-y-6 md:col-span-6 md:col-start-7">
            <div className="glass reveal p-6 md:p-8">
              <Label>What I make</Label>
              <ul className="mt-4">
                {offers.map((o, i) => (
                  <ListRow key={o.title} title={o.title} detail={o.summary} aside={String(i + 1).padStart(2, "0")} />
                ))}
              </ul>
            </div>
            <div id="packages" className="glass reveal p-6 md:p-8">
              <Label>Fixed-price packages</Label>
              <ul className="mt-4">
                {packages.map((p) => (
                  <ListRow key={p.name} title={p.name} detail={p.detail} aside={p.bestFor} />
                ))}
              </ul>
            </div>
            <div className="glass reveal p-6 md:p-8">
              <Label>How it works</Label>
              <ul className="mt-4">
                {processSteps.map((s, i) => (
                  <ListRow key={s.title} title={s.title} detail={s.text} aside={`Step ${i + 1}`} />
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Container>

      {/* Reviews */}
      <Container className="divider-nova relative py-24 md:py-32">
        <div aria-hidden="true" className="orb orb-teal left-1/3 top-1/4 h-80 w-80 opacity-25" />
        <section id="reviews" className="relative">
          <Label>What clients say · Upwork reviews</Label>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <figure key={t.source} className="glass reveal flex flex-col p-6 md:p-8" style={{ "--i": i } as React.CSSProperties}>
                <span aria-hidden="true" className="bg-gradient-to-r from-amber-300 to-pink-400 bg-clip-text font-serif text-6xl leading-none text-transparent">&ldquo;</span>
                <blockquote className="mt-2 flex-1 text-lg leading-snug text-white md:text-xl">{t.quote}</blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-4"><Label className="text-amber-300/80">{t.source}</Label></figcaption>
              </figure>
            ))}
          </div>
          <a
            href={UPWORK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-12 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-white/70 underline-offset-4 hover:text-white hover:underline"
          >
            Read all reviews on Upwork <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </section>
      </Container>

      {/* Contact */}
      <Container className="divider-nova relative py-24 md:py-32">
        <div aria-hidden="true" className="orb orb-violet right-0 top-1/4 h-[30rem] w-[30rem]" />
        <section id="contact" className="relative grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <Display className="reveal">Send me your <span className="text-nova">product link.</span></Display>
            <p className="mt-6 max-w-md text-white/70">I&apos;ll reply with the three ad angles I&apos;d test first.</p>
            <ul className="mt-10">
              <ListRow title="Prefer Upwork?" detail="Same packages, with Upwork's payment protection." />
              <ListRow title="Email" detail={email} />
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a href={UPWORK_URL} target="_blank" rel="noopener noreferrer" className="btn-nova">
                Hire me on Upwork <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a href={`mailto:${email}`} className="font-mono text-xs uppercase tracking-wider text-white/70 underline-offset-4 hover:text-white hover:underline">
                Email me
              </a>
            </div>
          </div>
          <div className="glass reveal p-6 md:col-span-6 md:col-start-7 md:p-8">
            <ContactForm email={email} />
          </div>
        </section>
      </Container>
    </main>
  )
}
