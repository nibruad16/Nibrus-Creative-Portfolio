import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/admin-auth'
import { projects as builtInProjects } from '@/lib/data'

// POST - Copy the built-in projects (lib/data.ts) into the database so the admin can edit and
// remove them. Projects whose slug already exists are left untouched.
export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request)
  if (denied) return denied

  const rows = builtInProjects.map((p) => ({
    type: p.type,
    slug: p.slug,
    title: p.title,
    description: p.description ?? null,
    category: p.category ?? null,
    youtube_url: p.type === 'video' ? p.youtubeUrl ?? null : null,
    youtube_id: p.type === 'video' ? p.youtubeId ?? null : null,
    cover: p.cover ?? null,
    videos: p.type === 'video' ? p.videos ?? null : null,
    images: p.type === 'image' ? p.images : null,
    published: true,
  }))

  const { data, error } = await supabaseAdmin
    .from('projects')
    .upsert(rows, { onConflict: 'slug', ignoreDuplicates: true })
    .select('slug')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ imported: data?.length ?? 0, total: rows.length })
}
