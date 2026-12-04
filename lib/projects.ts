import { categories, projects as staticProjects } from "./data"
import type { Project as DataProject } from "./data"
import { extractYouTubeId } from "./youtube"

// Re-export Project type for consumers
export type Project = DataProject

// Fetch projects from API (admin-added projects)
async function fetchApiProjects(): Promise<Project[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 
                   (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000")
    const response = await fetch(`${baseUrl}/api/projects`, {
      cache: "no-store", // Always fetch fresh data
    })
    if (!response.ok) return []
    return await response.json()
  } catch (error) {
    console.error("Error fetching API projects:", error)
    return []
  }
}

// Get all projects (static + API)
export async function getAllProjects(): Promise<Project[]> {
  const apiProjects = await fetchApiProjects()
  // Merge: API projects first (newer), then static projects
  // Remove duplicates by slug (API projects take precedence)
  const projectMap = new Map<string, Project>()
  
  // Add static projects first
  staticProjects.forEach((p) => projectMap.set(p.slug, p))
  
  // Override with API projects (newer ones)
  apiProjects.forEach((p) => projectMap.set(p.slug, p))
  
  return Array.from(projectMap.values())
}

// Client-side version (for use in client components)
export async function getAllProjectsClient(): Promise<Project[]> {
  try {
    const response = await fetch("/api/projects", {
      cache: "no-store",
    })
    if (!response.ok) return staticProjects
    const apiProjects: Project[] = await response.json()
    
    // Merge projects
    const projectMap = new Map<string, Project>()
    staticProjects.forEach((p) => projectMap.set(p.slug, p))
    apiProjects.forEach((p) => projectMap.set(p.slug, p))
    
    return Array.from(projectMap.values())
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
  if (project.type === "image") return {}
  const url = project.youtubeId || project.youtubeUrl || ""
  const id = extractYouTubeId(url)
  if (!id) return {}
  const variant = url.includes("/shorts/") ? "oardefault" : "hq720"
  return { src: `https://i.ytimg.com/vi/${id}/${variant}.jpg`, fallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }
}
