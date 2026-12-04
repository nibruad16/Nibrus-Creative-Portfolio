-- One-time setup for a new Supabase project.
-- Run it in Supabase: SQL Editor -> New query -> paste this file -> Run. Safe to run again.

-- ---------- Projects ----------
CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('video', 'image')),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  youtube_url TEXT,
  youtube_id TEXT,
  cover TEXT,
  videos JSONB,
  images JSONB,
  published BOOLEAN DEFAULT true
);

CREATE INDEX IF NOT EXISTS projects_slug_idx ON projects(slug);
CREATE INDEX IF NOT EXISTS projects_published_idx ON projects(published);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Visitors may read published projects; all writes go through the site's admin API,
-- which uses the service-role key and checks the admin email allowlist
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view published projects" ON projects;
CREATE POLICY "Public can view published projects" ON projects FOR SELECT USING (published = true);
DROP POLICY IF EXISTS "Authenticated users can do everything" ON projects;

-- ---------- Site settings (title, bio, contact) ----------
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  site_title TEXT,
  site_description TEXT,
  site_logo TEXT,
  hero_title TEXT,
  hero_subtitle TEXT,
  hero_video_url TEXT,
  hero_cta_primary_text TEXT,
  hero_cta_primary_link TEXT,
  hero_cta_secondary_text TEXT,
  hero_cta_secondary_link TEXT,
  about_title TEXT,
  about_description TEXT,
  about_images JSONB,
  contact_email TEXT,
  contact_phone_primary TEXT,
  contact_phone_secondary TEXT,
  social_links JSONB,
  footer_text TEXT,
  meta_keywords TEXT[],
  meta_image TEXT
);

-- Start from the text the site shows today, so connecting the database changes nothing visible
INSERT INTO site_settings (
  id, site_title, site_description, hero_title, hero_subtitle, hero_video_url,
  about_title, about_description, contact_email
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Nibru Kefyalew | AI UGC Ads for E-commerce Brands',
  'AI UGC and video ads for e-commerce brands: 5–10 hook variations per product, researched, scripted and ready to test on Meta and TikTok.',
  'Nibru Kefyalew. AI UGC ad creative for e-commerce brands.',
  '5–10 hook variations per product, researched, scripted and ready to upload on Meta and TikTok.',
  'https://res.cloudinary.com/dbdwavjez/video/upload/q_auto,f_auto,w_960/v1755177584/FIna_480_hero_bbn0ck.mp4',
  'Creative strategist and software engineer.',
  'I start with your customers'' words and your competitors'' ads, write the angles and hooks, then produce the variations through my own AI production pipeline. That''s how I deliver volume without cutting quality.',
  'nibruad16@gmail.com'
) ON CONFLICT (id) DO NOTHING;

DROP TRIGGER IF EXISTS update_site_settings_updated_at ON site_settings;
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view site settings" ON site_settings;
CREATE POLICY "Public can view site settings" ON site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Authenticated users can update site settings" ON site_settings;

-- ---------- Services (used by the admin's services API) ----------
CREATE TABLE IF NOT EXISTS services (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT,
  icon TEXT DEFAULT 'Stars',
  image TEXT,
  includes TEXT[],
  coming_soon BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT true
);
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view published services" ON services;
CREATE POLICY "Public can view published services" ON services FOR SELECT USING (published = true);

-- ---------- Storage for uploaded images and videos ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-media', 'project-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view project media" ON storage.objects;
CREATE POLICY "Public can view project media" ON storage.objects
  FOR SELECT USING (bucket_id = 'project-media');
