-- Migration 006: Grievance Redressal & Takedown Requests (IT Rules 2021 / DPDP Act 2023)

CREATE TABLE IF NOT EXISTS public.grievance_requests (
  id TEXT PRIMARY KEY,
  request_type TEXT NOT NULL,
  target_reference TEXT DEFAULT '',
  requester_email TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'received',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.grievance_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on grievance_requests"
  ON public.grievance_requests FOR ALL
  USING (auth.role() = 'service_role');
