-- Additional foreign-key indexes added after initial CAG schema deployment.
create index if not exists application_events_actor_id_idx on public.application_events(actor_id);
create index if not exists application_events_application_id_idx on public.application_events(application_id);
create index if not exists assessment_attempts_assessment_id_idx on public.assessment_attempts(assessment_id);
create index if not exists assessment_attempts_graded_by_idx on public.assessment_attempts(graded_by);
create index if not exists assessments_job_id_idx on public.assessments(job_id);
create index if not exists jobs_created_by_idx on public.jobs(created_by);
