-- Expose only the minimum privileges required by the anonymous application flow.
-- RLS policies restrict which questions are visible and which applications may be inserted.
grant insert on table public.applications to anon;
grant select on table public.screening_questions to anon;
