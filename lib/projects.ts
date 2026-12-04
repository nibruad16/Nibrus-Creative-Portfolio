import { categories, projects as staticProjects } from "./data"
import type { Project as DataProject } from "./data"
import { extractYouTubeId } from "./youtube"

// Re-export Project type for consumers
export type Project = DataProject

// Database rows use snake_case (youtube_url); the site uses the Project shape from lib/data
export function normalizeProject(row: any): Project {
  return {
    type: row.type,
    slug: row.slug,
    title: row.title,
    description: row.description ?? undefined,
    category: row.category ?? undefined,
    youtubeUrl: row.youtubeUrl ?? row.youtube_url ?? undefined,
    youtubeId: row.youtubeId ?? row.youtube_id ?? undefined,
    cover: row.cover ?? undefined,
    videos: row.videos ?? undefined,
    images: row.images ?? [],
  } as Project
}

// The admin's projects replace the built-in list once the database holds any; the built-in list
// in lib/data.ts is only a fallback for when the database is empty or unreachable
export function chooseProjects(fromDatabase: Project[] | null): Project[] {
  return fromDatabase && fromDatabase.length > 0 ? fromDatabase : staticProjects
}

// Client-side: published projects from the API, or the built-in list as a fallback
export async function getAllProjectsClient(): Promise<Project[]> {
  try {
    const response = await fetch("/api/projects", { cache: "no-store" })
    if (!response.ok) return staticProjects
    const rows: any[] = await response.json()
    return chooseProjects(rows.map(normalizeProject))
  } catch (error) {
    console.error("Error fetching projects:", error)
    return staticProjects
  }
}

// Categories that actually have projects, in the preferred order, then any others
export function projectCategories(projects: Project[]): string[] {
  const present = Array.from(new Set(projects.map((p) => p.category).filter(Boolean))) as string[]
  return [
    ...categories.filter((c) => present.includes(c)),
    ...present.filter((c) => !categories.includes(c)),
  ]
}

// Ads first: order by category rank, keeping the original order within a category
export function sortAdsFirst(projects: Project[]): Project[] {
  const rank = (p: Project) => {
    const i = categories.indexOf(p.category || "")
    return i === -1 ? categories.length : i
  }
  return projects
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .map(({ p }) => p)
}

// Cover image for a project: its own cover, else a YouTube thumbnail without letterbox bars
// (square for Shorts, HD 16:9 otherwise), with the always-present hqdefault as fallback
export function projectThumb(project: Project): { src?: string; fallback?: string } {
  if (project.cover) return { src: project.cover }
  if (project.type === "image") return { src: project.images?.[0]?.src }
  const url = project.youtubeId || project.youtubeUrl || ""
  const id = extractYouTubeId(url)
  if (!id) return {}
  const variant = url.includes("/shorts/") ? "oardefault" : "hq720"
  return { src: `https://i.ytimg.com/vi/${id}/${variant}.jpg`, fallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }
}
