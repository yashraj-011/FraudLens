-- Migration 008: Consent-Based Family Protection Hub (Family Shield, Check With Family, Shared Checklist)

CREATE TABLE IF NOT EXISTS public.family_circles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  invite_code VARCHAR(24) NOT NULL UNIQUE,
  owner_token VARCHAR(128) NOT NULL,
  owner_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES public.family_circles(id) ON DELETE CASCADE,
  member_token VARCHAR(128) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL DEFAULT '',
  relation VARCHAR(60) DEFAULT 'Family Member',
  role VARCHAR(24) NOT NULL DEFAULT 'member', -- 'organizer' | 'member'
  city VARCHAR(100),
  consent_share_checks BOOLEAN NOT NULL DEFAULT TRUE,
  consent_share_reports BOOLEAN NOT NULL DEFAULT FALSE,
  consent_receive_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (circle_id, member_token)
);

CREATE TABLE IF NOT EXISTS public.family_triage_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES public.family_circles(id) ON DELETE CASCADE,
  requester_token VARCHAR(128) NOT NULL,
  requester_name VARCHAR(100) NOT NULL,
  message_text TEXT NOT NULL,
  identifier VARCHAR(180),
  channel VARCHAR(60) DEFAULT 'WhatsApp',
  amount_requested VARCHAR(60),
  auto_risk_level VARCHAR(24) DEFAULT 'Medium',
  auto_category VARCHAR(100) DEFAULT 'Suspicious Message',
  auto_findings JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'pending', -- 'pending' | 'safe' | 'suspicious' | 'scam_confirmed'
  advisor_name VARCHAR(100),
  advisor_note TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.family_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES public.family_circles(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
  item_id VARCHAR(64) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by VARCHAR(100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (circle_id, member_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_family_members_circle ON public.family_members(circle_id);
CREATE INDEX IF NOT EXISTS idx_family_members_token ON public.family_members(member_token);
CREATE INDEX IF NOT EXISTS idx_family_triage_circle ON public.family_triage_requests(circle_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_family_checklist_circle ON public.family_checklist_items(circle_id);

ALTER TABLE public.family_circles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_triage_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_checklist_items ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['family_circles', 'family_members', 'family_triage_requests', 'family_checklist_items']
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE tablename = tbl AND policyname = 'Allow API access ' || tbl
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL USING (true) WITH CHECK (true);',
        'Allow API access ' || tbl,
        tbl
      );
    END IF;
  END LOOP;
END $$;
