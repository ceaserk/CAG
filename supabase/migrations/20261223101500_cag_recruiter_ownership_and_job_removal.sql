-- CAG recruiter ownership and safe vacancy removal.
-- Existing candidate applications are assigned to the creator of their vacancy.
update public.applications a
set assigned_to = j.created_by
from public.jobs j
where a.job_id = j.id and a.assigned_to is null;

drop policy if exists jobs_authenticated_read_published_or_recruiter on public.jobs;
drop policy if exists jobs_recruiter_insert on public.jobs;
drop policy if exists jobs_recruiter_update on public.jobs;
drop policy if exists jobs_recruiter_delete on public.jobs;
create policy jobs_owner_or_superadmin_select on public.jobs for select to authenticated
using (created_by = (select auth.uid()) or exists (
 select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin'
 and (select auth.jwt()->'app_metadata'->>'role')='super_admin'
));
create policy jobs_owner_or_superadmin_insert on public.jobs for insert to authenticated
with check (created_by=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy jobs_owner_or_superadmin_update on public.jobs for update to authenticated
using (created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin'))
with check (created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin'));
create policy jobs_owner_or_superadmin_delete on public.jobs for delete to authenticated
using (created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin'));

drop policy if exists applications_recruiter_read on public.applications;
drop policy if exists applications_recruiter_update on public.applications;
create policy applications_assignee_or_superadmin_select on public.applications for select to authenticated
using (assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin'));
create policy applications_assignee_or_superadmin_update on public.applications for update to authenticated
using (assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin'))
with check (assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin'));

drop policy if exists applications_public_submit on public.applications;
create policy applications_public_submit on public.applications for insert to anon, authenticated
with check (
 length(trim(candidate_name)) between 2 and 160
 and candidate_email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$'
 and length(trim(resume_path))>0
 and exists(select 1 from public.jobs j where j.id=applications.job_id and j.status='published'
  and (j.application_deadline is null or j.application_deadline>=current_date)
  and split_part(applications.resume_path,'/',1)=j.id::text
  and applications.assigned_to=j.created_by)
);

drop policy if exists application_events_recruiter_read on public.application_events;
drop policy if exists application_events_recruiter_insert on public.application_events;
create policy application_events_assignee_or_superadmin_select on public.application_events for select to authenticated
using (exists(select 1 from public.applications a where a.id=application_events.application_id and (
 a.assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));
create policy application_events_assignee_or_superadmin_insert on public.application_events for insert to authenticated
with check (actor_id=(select auth.uid()) and exists(select 1 from public.applications a where a.id=application_events.application_id and (
 a.assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));

drop policy if exists assessments_recruiter_all on public.assessments;
create policy assessments_owner_or_superadmin_all on public.assessments for all to authenticated
using (exists(select 1 from public.jobs j where j.id=assessments.job_id and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)))
with check (exists(select 1 from public.jobs j where j.id=assessments.job_id and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));

drop policy if exists assessment_questions_recruiter_all on public.assessment_questions;
create policy assessment_questions_owner_or_superadmin_all on public.assessment_questions for all to authenticated
using (exists(select 1 from public.assessments x join public.jobs j on j.id=x.job_id where x.id=assessment_questions.assessment_id and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)))
with check (exists(select 1 from public.assessments x join public.jobs j on j.id=x.job_id where x.id=assessment_questions.assessment_id and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));

drop policy if exists screening_admin_all on public.screening_questions;
create policy screening_questions_owner_or_superadmin_all on public.screening_questions for all to authenticated
using (exists(select 1 from public.jobs j where j.id=screening_questions.job_id and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)))
with check (exists(select 1 from public.jobs j where j.id=screening_questions.job_id and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));

drop policy if exists assessment_attempts_recruiter_all on public.assessment_attempts;
create policy assessment_attempts_assignee_or_superadmin_all on public.assessment_attempts for all to authenticated
using (exists(select 1 from public.applications a where a.id=assessment_attempts.application_id and (
 a.assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)))
with check (exists(select 1 from public.applications a where a.id=assessment_attempts.application_id and (
 a.assigned_to=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));

drop policy if exists candidate_resume_recruiter_read on storage.objects;
create policy candidate_resume_assignee_or_superadmin_read on storage.objects for select to authenticated
using (bucket_id='candidate-resumes' and exists(select 1 from public.jobs j where j.id::text=split_part(objects.name,'/',1) and (
 j.created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='super_admin' and (select auth.jwt()->'app_metadata'->>'role')='super_admin')
)));

-- Assign each new candidate application to the owner of the vacancy.
create or replace function public.assign_application_to_vacancy_owner()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  select j.created_by into new.assigned_to
  from public.jobs j
  where j.id = new.job_id
    and j.status = 'published'
    and (j.application_deadline is null or j.application_deadline >= current_date);
  if new.assigned_to is null then
    raise exception 'This vacancy is not accepting applications.';
  end if;
  return new;
end;
$$;

drop trigger if exists assign_application_to_vacancy_owner on public.applications;
create trigger assign_application_to_vacancy_owner
before insert on public.applications
for each row execute function public.assign_application_to_vacancy_owner();
