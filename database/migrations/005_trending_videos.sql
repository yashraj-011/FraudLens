-- Migration 005: Admin-pinned Trending Fraud Videos

CREATE TABLE IF NOT EXISTS public.trending_videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  category TEXT DEFAULT 'General Fraud',
  channel_name TEXT DEFAULT 'Official / Curated',
  description TEXT DEFAULT '',
  created_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.trending_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read trending_videos"
  ON public.trending_videos FOR SELECT
  USING (true);

CREATE POLICY "Service role full access on trending_videos"
  ON public.trending_videos FOR ALL
  USING (auth.role() = 'service_role');
