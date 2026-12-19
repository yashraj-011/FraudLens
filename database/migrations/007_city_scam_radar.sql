-- Migration 007: India City-Wise Live Scam Radar / Heatmap (with Street-Level Locality & GPS Nearby Support)
-- Adds optional city, state, locality, latitude, longitude to incidents and creates community scam pings table.

ALTER TABLE public.incidents
  ADD COLUMN IF NOT EXISTS city VARCHAR(100),
  ADD COLUMN IF NOT EXISTS state VARCHAR(100),
  ADD COLUMN IF NOT EXISTS locality VARCHAR(150),
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

CREATE INDEX IF NOT EXISTS idx_incidents_city ON public.incidents(city);

CREATE TABLE IF NOT EXISTS public.city_scam_pings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  region VARCHAR(50) NOT NULL,
  locality VARCHAR(150),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  fraud_category VARCHAR(120) NOT NULL,
  platform VARCHAR(80) DEFAULT 'Phone Call / SMS',
  session_token VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_city_scam_pings_city ON public.city_scam_pings(city);
CREATE INDEX IF NOT EXISTS idx_city_scam_pings_created ON public.city_scam_pings(created_at DESC);

ALTER TABLE public.city_scam_pings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'city_scam_pings' AND policyname = 'Public read city_scam_pings'
  ) THEN
    CREATE POLICY "Public read city_scam_pings"
      ON public.city_scam_pings FOR SELECT
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'city_scam_pings' AND policyname = 'Public insert city_scam_pings'
  ) THEN
    CREATE POLICY "Public insert city_scam_pings"
      ON public.city_scam_pings FOR INSERT
      WITH CHECK (true);
  END IF;
END $$;
