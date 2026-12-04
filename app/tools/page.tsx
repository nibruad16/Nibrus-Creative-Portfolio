import type { Metadata } from "next"
import { Container, Display, Label } from "@/components/editorial"
import { ToolCard } from "@/components/tool-card"
import { toolCategories } from "@/lib/tools"

export const metadata: Metadata = {
  title: "Tools • Professional Editing, VFX, and AI",
  description:
    "My professional toolkit across editing, color, sound, VFX/CGI, and AI generation — selected to deliver cinematic results.",
}

export default function ToolsPage() {
  return (
    <main className="relative min-h-screen overflow-x-clip text-white">
      <div aria-hidden="true" className="orb orb-violet -right-32 top-16 h-[28rem] w-[28rem]" />
      <Container className="relative pt-32 pb-24 md:pt-40">
        <div aria-hidden="true" className="moon parallax-near pointer-events-none absolute right-6 top-28 h-20 w-20 md:right-16 md:h-28 md:w-28" />
        <Label>Tools</Label>
        <Display as="h1" className="mt-6 pr-24">My <span className="text-nova">toolkit</span></Display>
        <p className="mt-6 max-w-xl text-white/70">
          The AI generation, editing, color and sound tools I use to research, produce and finish ads.
        </p>
        <div className="mt-16 space-y-16">
          {toolCategories.map((cat) => (
            <section key={cat.title} className="divider-nova pt-10">
              <Label className="text-amber-300/80">{cat.title}</Label>
              {cat.description ? <p className="mt-2 max-w-xl text-sm text-white/60">{cat.description}</p> : null}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cat.tools.map((tool) => (
                  <ToolCard key={tool.name} tool={tool} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </main>
  )
}
