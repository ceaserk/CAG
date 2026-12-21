-- Consolidate overlapping public and recruiter read policies while preserving recruiter writes.
drop policy if exists jobs_public_published_read on public.jobs;
drop policy if exists jobs_recruiter_read on public.jobs;
create policy jobs_read_published_or_recruiter on public.jobs for select to anon,authenticated
using (status='published' or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
drop policy if exists organizations_admin_manage on public.organizations;
drop policy if exists organizations_public_read on public.organizations;
create policy organizations_public_or_recruiter_read on public.organizations for select to anon,authenticated
using (exists(select 1 from public.jobs j where j.organization_id=organizations.id and j.status='published') or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy organizations_recruiter_insert on public.organizations for insert to authenticated
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy organizations_recruiter_update on public.organizations for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy organizations_recruiter_delete on public.organizations for delete to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
