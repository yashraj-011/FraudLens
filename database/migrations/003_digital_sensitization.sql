-- Migration 003: Digital Sensitization Learning Module

CREATE TABLE IF NOT EXISTS public.learning_tracks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  audience_group TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'published'
);

CREATE TABLE IF NOT EXISTS public.learning_modules (
  id TEXT PRIMARY KEY,
  track_id TEXT REFERENCES public.learning_tracks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  difficulty TEXT DEFAULT 'Beginner',
  sort_order INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.lessons (
  id TEXT PRIMARY KEY,
  module_id TEXT REFERENCES public.learning_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  language TEXT DEFAULT 'en',
  objective TEXT NOT NULL,
  content TEXT NOT NULL,
  warning_signs JSONB DEFAULT '[]'::jsonb,
  recommended_action TEXT NOT NULL,
  duration TEXT DEFAULT '3 min',
  source TEXT DEFAULT 'FraudLens Editorial / CERT-In',
  reviewed_at DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'published'
);

CREATE TABLE IF NOT EXISTS public.scenarios (
  id TEXT PRIMARY KEY,
  lesson_id TEXT REFERENCES public.lessons(id) ON DELETE CASCADE,
  scenario_type TEXT DEFAULT 'spot_the_scam',
  prompt TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_response JSONB NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id TEXT PRIMARY KEY,
  lesson_id TEXT REFERENCES public.lessons(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.user_learning_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  completion_status TEXT DEFAULT 'completed',
  best_score INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

ALTER TABLE public.user_learning_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access on user_learning_progress"
  ON public.user_learning_progress FOR ALL
  USING (auth.role() = 'service_role');
