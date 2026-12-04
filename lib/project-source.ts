// Server only: imports the service-role Supabase client
import { projects as staticProjects, type Project } from "@/lib/data"
import { chooseProjects, normalizeProject } from "@/lib/projects"
import { supabaseAdmin } from "@/lib/supabase/server"

// Server-side reads straight from the database (no HTTP round trip), falling back to the
// built-in projects when the database is empty or unreachable

async function fetchPublished(): Promise<Project[] | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
    if (error) {
      console.error("Error loading projects:", error.message)
      return null
    }
    return (data ?? []).map(normalizeProject)
  } catch (error) {
    console.error("Error loading projects:", error)
    return null
  }
}

export async function getSiteProjects(): Promise<Project[]> {
  return chooseProjects(await fetchPublished())
}

export async function getSiteProjectBySlug(slug: string): Promise<{ project: Project | null; all: Project[] }> {
  const all = await getSiteProjects()
  return { project: all.find((p) => p.slug === slug) ?? null, all }
}

export { staticProjects }
