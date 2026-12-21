alter table public.assessment_attempts
  add column if not exists access_token_hash text unique,
  add column if not exists invite_expires_at timestamptz,
  add column if not exists deadline_at timestamptz;

create index if not exists assessment_attempts_token_hash_idx
  on public.assessment_attempts(access_token_hash)
  where access_token_hash is not null;

create or replace function public.cag_open_assessment(p_token text)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, public
as $$
declare v record; v_questions jsonb;
begin
  if p_token is null or length(p_token) < 32 or length(p_token) > 128 then
    return jsonb_build_object('ok', false, 'message', 'This assessment link is invalid.');
  end if;
  select aa.id, aa.status, aa.invite_expires_at, aa.deadline_at, aa.assessment_id,
         aa.score, a.title, a.instructions, a.assessment_type, a.duration_minutes,
         a.auto_submit, a.is_active, ap.candidate_name, j.title as job_title
    into v
    from public.assessment_attempts aa
    join public.assessments a on a.id = aa.assessment_id
    join public.applications ap on ap.id = aa.application_id
    join public.jobs j on j.id = ap.job_id
   where aa.access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
     and a.job_id = ap.job_id
   for update of aa;
  if not found or not v.is_active then
    return jsonb_build_object('ok', false, 'message', 'This assessment link is invalid or no longer available.');
  end if;
  if v.status = 'invited' then
    if v.invite_expires_at is not null and v.invite_expires_at < now() then
      update public.assessment_attempts set status = 'expired' where access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
      return jsonb_build_object('ok', false, 'message', 'This invitation has expired. Please contact CAG.');
    end if;
    update public.assessment_attempts
       set status = 'in_progress', started_at = now(),
           deadline_at = case when v.duration_minutes is null then null else now() + make_interval(mins => v.duration_minutes) end
     where access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
    select * into v from (
      select aa.status, aa.deadline_at, aa.score, a.title, a.instructions, a.assessment_type,
             a.duration_minutes, a.auto_submit, a.is_active, ap.candidate_name, j.title as job_title,
             aa.assessment_id
        from public.assessment_attempts aa
        join public.assessments a on a.id = aa.assessment_id
        join public.applications ap on ap.id = aa.application_id
        join public.jobs j on j.id = ap.job_id
       where aa.access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
    ) opened;
  end if;
  if v.status = 'in_progress' and v.deadline_at is not null and v.deadline_at < now() and not v.auto_submit then
    update public.assessment_attempts set status = 'expired' where access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
    return jsonb_build_object('ok', false, 'message', 'The time limit has expired. Please contact CAG.');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', q.id, 'prompt', q.prompt, 'question_type', q.question_type,
    'options', case when q.question_type = 'mcq' then q.options else '[]'::jsonb end,
    'points', q.points, 'sort_order', q.sort_order
  ) order by q.sort_order), '[]'::jsonb)
    into v_questions from public.assessment_questions q where q.assessment_id = v.assessment_id;
  return jsonb_build_object(
    'ok', true, 'status', v.status, 'score', v.score, 'candidate_name', v.candidate_name,
    'job_title', v.job_title, 'title', v.title, 'instructions', v.instructions,
    'assessment_type', v.assessment_type, 'duration_minutes', v.duration_minutes,
    'auto_submit', v.auto_submit, 'deadline_at', v.deadline_at, 'questions', v_questions
  );
end;
$$;

create or replace function public.cag_submit_assessment(p_token text, p_answers jsonb)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, public
as $$
declare v record; v_mcq_count integer; v_written_count integer; v_score numeric;
begin
  if p_token is null or length(p_token) < 32 or length(p_token) > 128 then
    return jsonb_build_object('ok', false, 'message', 'This assessment link is invalid.');
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or octet_length(p_answers::text) > 100000 then
    return jsonb_build_object('ok', false, 'message', 'Your answers could not be accepted. Please check them and try again.');
  end if;
  select aa.id, aa.status, aa.deadline_at, a.auto_submit, aa.assessment_id
    into v from public.assessment_attempts aa
    join public.assessments a on a.id = aa.assessment_id
   where aa.access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
   for update of aa;
  if not found then return jsonb_build_object('ok', false, 'message', 'This assessment link is invalid.'); end if;
  if v.status in ('submitted', 'graded') then
    return jsonb_build_object('ok', true, 'status', v.status, 'message', 'Your assessment has already been submitted.');
  end if;
  if v.status <> 'in_progress' then
    return jsonb_build_object('ok', false, 'message', 'This assessment is no longer accepting answers.');
  end if;
  if v.deadline_at is not null and v.deadline_at < now() and not v.auto_submit then
    update public.assessment_attempts set status = 'expired' where id = v.id;
    return jsonb_build_object('ok', false, 'message', 'The time limit has expired. Your answers were not submitted.');
  end if;
  if exists (
    select 1 from jsonb_each(p_answers) e
     where jsonb_typeof(e.value) is distinct from 'string'
        or not exists (select 1 from public.assessment_questions q
                        where q.assessment_id = v.assessment_id and q.id::text = e.key)
  ) then
    return jsonb_build_object('ok', false, 'message', 'Some answers were invalid. Please refresh the assessment and try again.');
  end if;
  if exists (
    select 1 from public.assessment_questions q
     where q.assessment_id = v.assessment_id and q.question_type = 'mcq'
       and p_answers ? q.id::text and not (q.options ? (p_answers ->> q.id::text))
  ) then
    return jsonb_build_object('ok', false, 'message', 'One or more selected options are invalid.');
  end if;
  select count(*) filter (where q.question_type = 'mcq'),
         count(*) filter (where q.question_type = 'written'),
         coalesce(sum(case when q.question_type = 'mcq' and p_answers -> q.id::text = q.correct_answer then q.points else 0 end), 0)
    into v_mcq_count, v_written_count, v_score
    from public.assessment_questions q where q.assessment_id = v.assessment_id;
  update public.assessment_attempts set answers = p_answers,
    score = case when v_mcq_count > 0 then v_score else null end,
    status = 'submitted', submitted_at = now() where id = v.id;
  return jsonb_build_object('ok', true, 'status', 'submitted',
    'objective_score', case when v_mcq_count > 0 then v_score else null end,
    'manual_grading_required', v_written_count > 0,
    'message', 'Thank you. Your assessment has been submitted successfully.');
end;
$$;

revoke all on function public.cag_open_assessment(text) from public;
revoke all on function public.cag_submit_assessment(text, jsonb) from public;
grant execute on function public.cag_open_assessment(text) to anon;
grant execute on function public.cag_submit_assessment(text, jsonb) to anon;
