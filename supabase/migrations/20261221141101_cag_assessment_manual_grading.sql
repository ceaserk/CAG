alter table public.assessment_attempts
  add column if not exists grading_notes text,
  add column if not exists graded_at timestamptz;
