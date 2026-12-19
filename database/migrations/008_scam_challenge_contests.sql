-- Migration 008: "Spot the 2026 Scam" Viral Challenge & Bootcamp Contests
-- Supports both public contests (all website users) and private room-code bootcamp contests (colleges/schools/areas).

CREATE TABLE IF NOT EXISTS public.scam_contests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  description TEXT DEFAULT '',
  institution VARCHAR(160) DEFAULT 'Open All-India',
  sponsor_name VARCHAR(120) DEFAULT '',
  prize_pool VARCHAR(120) DEFAULT 'Certificates & Prizes',
  entry_fee INTEGER NOT NULL DEFAULT 0,
  visibility VARCHAR(20) NOT NULL DEFAULT 'public',
  status VARCHAR(20) NOT NULL DEFAULT 'live',
  created_by VARCHAR(150),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scam_contests_code ON public.scam_contests(code);
CREATE INDEX IF NOT EXISTS idx_scam_contests_status ON public.scam_contests(status);

CREATE TABLE IF NOT EXISTS public.contest_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contest_id UUID REFERENCES public.scam_contests(id) ON DELETE CASCADE,
  contest_code VARCHAR(32) NOT NULL,
  user_id VARCHAR(120),
  participant_name VARCHAR(140) NOT NULL,
  email VARCHAR(180) NOT NULL,
  phone VARCHAR(30) DEFAULT '',
  institution VARCHAR(160) DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 5,
  time_taken_ms INTEGER NOT NULL DEFAULT 60000,
  payment_status VARCHAR(30) NOT NULL DEFAULT 'free',
  razorpay_order_id VARCHAR(120),
  razorpay_payment_id VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contest_entries_code ON public.contest_entries(contest_code);
CREATE INDEX IF NOT EXISTS idx_contest_entries_rank ON public.contest_entries(contest_code, score DESC, time_taken_ms ASC);

ALTER TABLE public.scam_contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contest_entries ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scam_contests' AND policyname = 'Public read scam_contests'
  ) THEN
    CREATE POLICY "Public read scam_contests"
      ON public.scam_contests FOR SELECT
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'contest_entries' AND policyname = 'Public read contest_entries'
  ) THEN
    CREATE POLICY "Public read contest_entries"
      ON public.contest_entries FOR SELECT
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'contest_entries' AND policyname = 'Public insert contest_entries'
  ) THEN
    CREATE POLICY "Public insert contest_entries"
      ON public.contest_entries FOR INSERT
      WITH CHECK (true);
  END IF;
END $$;
