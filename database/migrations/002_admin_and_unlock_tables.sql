-- Migration 002: Persistent tables for Admin Audit Logs, Surge Alerts, Match Feedback, and Unlocked Reports

-- 1. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target_ref TEXT NOT NULL,
  details TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on audit_logs"
  ON public.audit_logs FOR ALL
  USING (auth.role() = 'service_role');

-- 2. Surge Alerts
CREATE TABLE IF NOT EXISTS public.surge_alerts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'General Fraud',
  severity TEXT DEFAULT 'high',
  message TEXT NOT NULL,
  region TEXT DEFAULT 'Pan-India',
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.surge_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read active surge_alerts"
  ON public.surge_alerts FOR SELECT
  USING (active = TRUE);
CREATE POLICY "Service role full access on surge_alerts"
  ON public.surge_alerts FOR ALL
  USING (auth.role() = 'service_role');

-- 3. Match Feedback
CREATE TABLE IF NOT EXISTS public.match_feedback (
  id TEXT PRIMARY KEY,
  public_reference TEXT NOT NULL,
  session_token TEXT DEFAULT 'anonymous',
  helpful BOOLEAN DEFAULT TRUE,
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.match_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on match_feedback"
  ON public.match_feedback FOR ALL
  USING (auth.role() = 'service_role');

-- 4. Unlocked Reports
CREATE TABLE IF NOT EXISTS public.unlocked_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_token TEXT NOT NULL,
  target_reference TEXT NOT NULL,
  payment_id TEXT DEFAULT 'demo',
  amount INTEGER DEFAULT 4900,
  unlocked_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_unlocked_reports_token_ref
  ON public.unlocked_reports (user_token, target_reference);

ALTER TABLE public.unlocked_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on unlocked_reports"
  ON public.unlocked_reports FOR ALL
  USING (auth.role() = 'service_role');
