-- Harden profile administration: use trusted app_metadata for the Super Administrator role.
drop policy if exists profiles_admin_manage on public.profiles;
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated using (id = (select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role') = 'super_admin');
create policy profiles_admin_manage on public.profiles for all to authenticated using ((select auth.jwt()->'app_metadata'->>'role') = 'super_admin') with check ((select auth.jwt()->'app_metadata'->>'role') = 'super_admin');
create index if not exists application_events_actor_id_idx on public.application_events(actor_id);
create index if not exists application_events_application_id_idx on public.application_events(application_id);
create index if not exists assessment_attempts_assessment_id_idx on public.assessment_attempts(assessment_id);
create index if not exists assessment_attempts_graded_by_idx on public.assessment_attempts(graded_by);
create index if not exists assessments_job_id_idx on public.assessments(job_id);
create index if not exists jobs_created_by_idx on public.jobs(created_by);
