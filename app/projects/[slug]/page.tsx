import Link from "next/link"
import { notFound } from "next/navigation"
import type { ImageProject, Project, VideoProject } from "@/lib/data"
import { getSiteProjectBySlug } from "@/lib/project-source"
import { sortAdsFirst } from "@/lib/projects"
import { extractYouTubeId } from "@/lib/youtube"
import { Container, Display, Label } from "@/components/editorial"

type Params = { slug: string }

export default async function ProjectDetail({ params }: { params: Promise<Params> }) {
  const { slug } = await params // Next.js 15 requires awaiting params
  const { project, all } = await getSiteProjectBySlug(slug)
  if (!project) return notFound()

  // Previous / next follow the same ads-first order as the grids
  const ordered = sortAdsFirst(all)
  const index = ordered.findIndex((p) => p.slug === project.slug)
  const prev = ordered[(index - 1 + ordered.length) % ordered.length]
  const next = ordered[(index + 1) % ordered.length]

  return (
    <main className="relative min-h-screen overflow-x-clip text-white">
      <div aria-hidden="true" className="orb orb-violet -right-32 top-20 h-[28rem] w-[28rem]" />
      <div aria-hidden="true" className="orb orb-pink -left-40 top-[40rem] h-96 w-96 opacity-30" />
      <Container className="relative pt-32 pb-12 md:pt-40">
        <Label className="text-amber-300/80">{project.category} · {project.type === "video" ? "Video" : "Images"}</Label>
        <Display as="h1" className="mt-6">{project.title}</Display>
      </Container>

      <Container>
        {project.type === "video" ? (
          <VideoView project={project as VideoProject} />
        ) : (
          <div className="glass p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.cover} alt={`${project.title} cover`} className="w-full rounded-[0.9rem] object-cover" />
          </div>
        )}
      </Container>

      <Container className="py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-12">
          <dl className="glass grid h-fit grid-cols-2 gap-6 p-6 md:col-span-4">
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

      <Container className="py-16 md:py-24">
        <div className="glass reveal relative overflow-hidden p-8 md:p-12">
          <div aria-hidden="true" className="planet pointer-events-none absolute -right-16 -top-16 h-56 w-56 opacity-80 md:h-72 md:w-72" />
          <Display className="relative max-w-2xl md:text-4xl lg:text-5xl">Want ads like this for <span className="text-nova">your product?</span></Display>
          <Link href="/#contact" className="btn-nova relative mt-8">
            Get 3 free ad angles →
          </Link>
        </div>
      </Container>

      <Container className="pb-24">
        <nav aria-label="More projects" className="flex items-center justify-between gap-6">
          <CaseLink project={prev} label="Previous case" direction="prev" />
          <CaseLink project={next} label="Next case" direction="next" />
        </nav>
      </Container>
    </main>
  )
}

// YouTube embed when the project has a YouTube link, otherwise its uploaded video files
function VideoView({ project }: { project: VideoProject }) {
  const url = project.youtubeId || project.youtubeUrl || ""
  const youtubeId = extractYouTubeId(url)
  const files = (project.videos || []).filter((v) => v.src && !extractYouTubeId(v.src))
  if (!youtubeId && files.length === 0) return <div className="text-white/70">No video added yet.</div>
  const vertical = url.includes("/shorts/")
  return (
    <div className="space-y-8">
      {youtubeId ? (
        <div className={vertical ? "mx-auto w-full max-w-sm" : "w-full"}>
          <div className={`glass relative overflow-hidden ${vertical ? "aspect-[9/16] rounded-[1.6rem] border-[5px] border-black ring-1 ring-white/25" : "aspect-video"}`}>
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      ) : null}
      {files.map((v, i) => (
        <figure key={i} className="glass p-1.5">
          <video src={v.src} controls playsInline className="w-full rounded-[0.9rem]" />
          {v.title ? <figcaption className="px-2 py-3"><Label className="text-white/80">{v.title}</Label></figcaption> : null}
        </figure>
      ))}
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
            <div className="glass p-1.5">
              <img src={img.src} alt={img.caption || `Image ${i + 1}`} className="w-full rounded-[0.9rem] object-cover" loading="lazy" />
            </div>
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

// Round link with its label spinning around the edge and an arrow in the middle
function CaseLink({ project, label, direction }: { project: Project; label: string; direction: "prev" | "next" }) {
  const pathId = `case-ring-${direction}`
  const text = `${label} • ${project.title} • `
  return (
    <Link
      href={`/projects/${project.slug}`}
      aria-label={`${label}: ${project.title}`}
      className="group relative flex h-32 w-32 items-center justify-center rounded-full border border-amber-400/40 bg-white/5 shadow-[0_0_30px_-8px_rgb(176_92_246/0.7)] backdrop-blur transition-all duration-500 hover:scale-105 hover:border-transparent hover:shadow-[0_0_50px_-6px_rgb(236_72_153/0.8)] md:h-40 md:w-40"
    >
      <span aria-hidden="true" className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-500 to-pink-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <svg aria-hidden="true" viewBox="0 0 100 100" className="spin-ring absolute inset-0 h-full w-full">
        <defs>
          <path id={pathId} d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-white/80 font-mono uppercase" style={{ fontSize: "7.2px", letterSpacing: "1.6px" }}>
          <textPath href={`#${pathId}`} textLength="236" lengthAdjust="spacing">
            {text.length > 46 ? `${label} • ${label} • ` : text}
          </textPath>
        </text>
      </svg>
      <span aria-hidden="true" className={`relative text-2xl text-white transition-transform duration-500 ${direction === "prev" ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}>
        {direction === "prev" ? "←" : "→"}
      </span>
    </Link>
  )
}
