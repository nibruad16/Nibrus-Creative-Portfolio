import Link from "next/link"
import { notFound } from "next/navigation"
import { getProjectBySlug, projects, type ImageProject, type Project } from "@/lib/data"
import { sortAdsFirst } from "@/lib/projects"
import { extractYouTubeId } from "@/lib/youtube"
import { Container, Display, Label } from "@/components/editorial"

type Params = { slug: string }

export default async function ProjectDetail({ params }: { params: Promise<Params> }) {
  const { slug } = await params // Next.js 15 requires awaiting params
  const project = getProjectBySlug(slug)
  if (!project) return notFound()

  // Previous / next follow the same ads-first order as the grids
  const ordered = sortAdsFirst(projects)
  const index = ordered.findIndex((p) => p.slug === project.slug)
  const prev = ordered[(index - 1 + ordered.length) % ordered.length]
  const next = ordered[(index + 1) % ordered.length]

  return (
    <main className="min-h-screen bg-black text-white">
      <Container className="pt-32 pb-12 md:pt-40">
        <Label>{project.category} · {project.type === "video" ? "Video" : "Images"}</Label>
        <Display as="h1" className="mt-6">{project.title}</Display>
      </Container>

      <Container>
        {project.type === "video" ? (
          <VideoView url={project.youtubeId || project.youtubeUrl || ""} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.cover} alt={`${project.title} cover`} className="w-full object-cover" />
        )}
      </Container>

      <Container className="py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-12">
          <dl className="grid grid-cols-2 gap-6 md:col-span-4">
            <div>
              <dt><Label>Category</Label></dt>
              <dd className="mt-1 text-sm">{project.category || "—"}</dd>
            </div>
            <div>
              <dt><Label>Format</Label></dt>
              <dd className="mt-1 text-sm">{project.type === "video" ? "Video" : `${(project as ImageProject).images.length} images`}</dd>
            </div>
          </dl>
          {project.description ? (
            <p className="text-base leading-relaxed text-white/75 md:col-span-7 md:col-start-6 md:text-lg">{project.description}</p>
          ) : null}
        </div>
      </Container>

      {project.type === "image" ? <Gallery project={project as ImageProject} /> : null}

      <Container className="border-t border-white/15 py-24">
        <Display className="md:text-4xl lg:text-5xl">Want ads like this for your product?</Display>
        <Link href="/#contact" className="mt-6 inline-block font-mono text-xs uppercase tracking-wider text-amber-400 underline-offset-4 hover:underline">
          Get 3 free ad angles →
        </Link>
      </Container>

      <Container className="pb-24">
        <nav aria-label="More projects" className="flex items-center justify-between gap-6">
          <CaseLink project={prev} label="Previous case" />
          <CaseLink project={next} label="Next case" />
        </nav>
      </Container>
    </main>
  )
}

function VideoView({ url }: { url: string }) {
  const youtubeId = extractYouTubeId(url)
  if (!youtubeId) return <div className="text-white/70">Invalid YouTube link.</div>
  const vertical = url.includes("/shorts/")
  return (
    <div className={vertical ? "mx-auto w-full max-w-sm" : "w-full"}>
      <div className={`relative overflow-hidden bg-white/5 ${vertical ? "aspect-[9/16]" : "aspect-video"}`}>
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1`}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  )
}

// Images in two offset columns, with captions and prompts as small labels
function Gallery({ project }: { project: ImageProject }) {
  return (
    <Container className="pb-24">
      <div className="grid items-start gap-x-6 gap-y-14 md:grid-cols-2">
        {project.images.map((img, i) => (
          <figure key={i} className={i % 2 === 1 ? "md:mt-24" : ""}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} alt={img.caption || `Image ${i + 1}`} className="w-full object-cover" loading="lazy" />
            {(img.caption || img.prompt) && (
              <figcaption className="mt-3 space-y-1">
                {img.caption && <Label className="block text-white/80">{img.caption}</Label>}
                {img.prompt && <Label className="block normal-case">Prompt: {img.prompt}</Label>}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </Container>
  )
}

function CaseLink({ project, label }: { project: Project; label: string }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/40 p-3 text-center transition-colors hover:border-amber-400 hover:bg-white hover:text-black md:h-36 md:w-36"
    >
      <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
    </Link>
  )
}
