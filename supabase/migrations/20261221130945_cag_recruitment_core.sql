create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null unique,
 full_name text not null default '',
 role text not null default 'recruiter' check (role in ('super_admin','recruiter')),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 slug text not null unique,
 website text,
 logo_url text,
 description text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.jobs (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid references public.organizations(id),
 created_by uuid references public.profiles(id),
 title text not null,
 slug text not null unique,
 summary text not null default '',
 description text not null default '',
 responsibilities text not null default '',
 qualifications text not null default '',
 location_city text,
 location_state text,
 workplace_type text not null default 'onsite' check (workplace_type in ('onsite','hybrid','remote')),
 employment_type text not null default 'full_time' check (employment_type in ('full_time','part_time','contract','temporary','internship')),
 salary_min numeric check (salary_min is null or salary_min >= 0),
 salary_max numeric check (salary_max is null or salary_max >= 0),
 salary_currency text not null default 'USD' check (salary_currency = 'USD'),
 application_deadline date,
 status text not null default 'draft' check (status in ('draft','published','closed','archived')),
 published_at timestamptz,
 scheduled_publish_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.screening_questions (
 id uuid primary key default gen_random_uuid(),
 job_id uuid not null references public.jobs(id) on delete cascade,
 question text not null,
 question_type text not null default 'text' check (question_type in ('text','yes_no','single_choice','multiple_choice')),
 options jsonb not null default '[]'::jsonb,
 is_required boolean not null default true,
 sort_order integer not null default 0,
 created_at timestamptz not null default now()
);
create table if not exists public.applications (
 id uuid primary key default gen_random_uuid(),
 job_id uuid not null references public.jobs(id),
 candidate_name text not null,
 candidate_email text not null,
 candidate_phone text,
 city text,
 state text,
 resume_path text not null,
 cover_letter text,
 screening_answers jsonb not null default '{}'::jsonb,
 stage text not null default 'application_received' check (stage in ('application_received','initial_screening','under_review','shortlisted','assessment_invited','interview_invited','final_review','selected','rejected')),
 recruiter_notes text,
 assigned_to uuid references public.profiles(id),
 submitted_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.application_events (
 id uuid primary key default gen_random_uuid(),
 application_id uuid not null references public.applications(id) on delete cascade,
 actor_id uuid references public.profiles(id),
 from_stage text,
 to_stage text not null,
 note text,
 created_at timestamptz not null default now()
);
create table if not exists public.assessments (
 id uuid primary key default gen_random_uuid(),
 job_id uuid not null references public.jobs(id) on delete cascade,
 title text not null,
 instructions text not null default '',
 assessment_type text not null check (assessment_type in ('mcq','written','aptitude','mixed')),
 duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
 auto_submit boolean not null default true,
 is_active boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.assessment_questions (
 id uuid primary key default gen_random_uuid(),
 assessment_id uuid not null references public.assessments(id) on delete cascade,
 prompt text not null,
 question_type text not null check (question_type in ('mcq','written')),
 options jsonb not null default '[]'::jsonb,
 correct_answer jsonb,
 points numeric not null default 1 check (points >= 0),
 sort_order integer not null default 0
);
create table if not exists public.assessment_attempts (
 id uuid primary key default gen_random_uuid(),
 assessment_id uuid not null references public.assessments(id),
 application_id uuid not null references public.applications(id),
 answers jsonb not null default '{}'::jsonb,
 score numeric,
 status text not null default 'invited' check (status in ('invited','in_progress','submitted','graded','expired')),
 started_at timestamptz,
 submitted_at timestamptz,
 graded_by uuid references public.profiles(id),
 created_at timestamptz not null default now()
);

create index if not exists jobs_public_idx on public.jobs(status,published_at desc);
create index if not exists jobs_org_idx on public.jobs(organization_id);
create index if not exists applications_job_idx on public.applications(job_id);
create index if not exists applications_stage_idx on public.applications(stage);
create index if not exists applications_assignee_idx on public.applications(assigned_to);
create index if not exists screening_questions_job_idx on public.screening_questions(job_id,sort_order);
create index if not exists assessment_questions_order_idx on public.assessment_questions(assessment_id,sort_order);
create index if not exists assessment_attempts_app_idx on public.assessment_attempts(application_id);

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.jobs enable row level security;
alter table public.screening_questions enable row level security;
alter table public.applications enable row level security;
alter table public.application_events enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_attempts enable row level security;

create policy profiles_read_self_or_admin on public.profiles for select to authenticated using (id=(select auth.uid()) or (select auth.jwt())->'app_metadata'->>'role'='super_admin');
create policy profiles_admin_insert on public.profiles for insert to authenticated with check ((select auth.jwt())->'app_metadata'->>'role'='super_admin');
create policy profiles_admin_update on public.profiles for update to authenticated using ((select auth.jwt())->'app_metadata'->>'role'='super_admin') with check ((select auth.jwt())->'app_metadata'->>'role'='super_admin');
create policy profiles_admin_delete on public.profiles for delete to authenticated using ((select auth.jwt())->'app_metadata'->>'role'='super_admin');

create policy organizations_admin_manage on public.organizations for all to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy organizations_public_read on public.organizations for select to anon,authenticated using (exists(select 1 from public.jobs j where j.organization_id=organizations.id and j.status='published') or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));

create policy jobs_public_published_read on public.jobs for select to anon,authenticated using (status='published');
create policy jobs_recruiter_read on public.jobs for select to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy jobs_recruiter_insert on public.jobs for insert to authenticated with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy jobs_recruiter_update on public.jobs for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy jobs_recruiter_delete on public.jobs for delete to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));

create policy screening_admin_all on public.screening_questions for all to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy applications_recruiter_read on public.applications for select to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy applications_recruiter_update on public.applications for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy application_events_recruiter_read on public.application_events for select to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy application_events_recruiter_insert on public.application_events for insert to authenticated with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy assessments_recruiter_all on public.assessments for all to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy assessment_questions_recruiter_all on public.assessment_questions for all to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
create policy assessment_attempts_recruiter_all on public.assessment_attempts for all to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active)) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active));
