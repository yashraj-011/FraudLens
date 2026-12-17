-- Migration 004: Saved safety checklist ticks for Digital Sensitization

CREATE TABLE IF NOT EXISTS public.user_checklist_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, item_id)
);

ALTER TABLE public.user_checklist_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on user_checklist_progress"
  ON public.user_checklist_progress FOR ALL
  USING (auth.role() = 'service_role');
