-- Restrict anonymous access to the minimum required by public job browsing and applications.
-- Row-level security remains responsible for filtering visible jobs/questions and validating submissions.
revoke all privileges on all tables in schema public from anon;
grant usage on schema public to anon;
grant select on table public.jobs, public.organizations, public.screening_questions to anon;
grant insert on table public.applications to anon;

-- The candidate-resumes bucket is private. Anonymous users may create new uploads only;
-- the storage RLS policy limits uploads to published jobs and their matching job folder.
revoke all privileges on table storage.objects from anon;
grant insert on table storage.objects to anon;

-- Keep future public-schema and storage tables closed to anon by default when migrations
-- are executed as postgres. Explicitly grant access only where a public workflow requires it.
alter default privileges for role postgres in schema public
  revoke all on tables from anon;
alter default privileges for role postgres in schema storage
  revoke all on tables from anon;
