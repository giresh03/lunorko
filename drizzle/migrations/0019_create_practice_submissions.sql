CREATE TABLE public.practice_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  problem_id text NOT NULL,
  language text NOT NULL,
  status text NOT NULL,
  passed_tests integer NOT NULL DEFAULT 0,
  total_tests integer NOT NULL DEFAULT 0,
  code text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX practice_submissions_user_created_idx ON public.practice_submissions (user_id, created_at DESC);
CREATE INDEX practice_submissions_user_problem_idx ON public.practice_submissions (user_id, problem_id);
GRANT SELECT ON public.practice_submissions TO authenticated;
GRANT ALL ON public.practice_submissions TO service_role;
ALTER TABLE public.practice_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read their own practice submissions" ON public.practice_submissions
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));