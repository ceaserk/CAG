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
    into v from public.assessment_attempts aa
    join public.assessments a on a.id = aa.assessment_id
    join public.applications ap on ap.id = aa.application_id
    join public.jobs j on j.id = ap.job_id
   where aa.access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
     and a.job_id = ap.job_id
   for update of aa;
  if not found or not v.is_active then
    return jsonb_build_object('ok', false, 'message', 'This assessment link is invalid or no longer available.');
  end if;
  if v.status = 'expired' then
    return jsonb_build_object('ok', false, 'message', 'This assessment has expired. Please contact CAG.');
  end if;
  if v.status in ('submitted','graded') then
    return jsonb_build_object('ok', true, 'status', v.status, 'score', v.score,
      'candidate_name', v.candidate_name, 'job_title', v.job_title, 'title', v.title,
      'instructions', v.instructions, 'assessment_type', v.assessment_type,
      'duration_minutes', v.duration_minutes, 'auto_submit', v.auto_submit,
      'deadline_at', v.deadline_at, 'questions', '[]'::jsonb);
  end if;
  if v.status = 'invited' then
    if v.invite_expires_at is not null and v.invite_expires_at < now() then
      update public.assessment_attempts set status = 'expired' where access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
      return jsonb_build_object('ok', false, 'message', 'This invitation has expired. Please contact CAG.');
    end if;
    update public.assessment_attempts set status = 'in_progress', started_at = now(),
      deadline_at = case when v.duration_minutes is null then null else now() + make_interval(mins => v.duration_minutes) end
      where access_token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
    select * into v from (
      select aa.status, aa.deadline_at, aa.score, a.title, a.instructions, a.assessment_type,
        a.duration_minutes, a.auto_submit, a.is_active, ap.candidate_name, j.title as job_title, aa.assessment_id
      from public.assessment_attempts aa join public.assessments a on a.id=aa.assessment_id
      join public.applications ap on ap.id=aa.application_id join public.jobs j on j.id=ap.job_id
      where aa.access_token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex')
    ) opened;
  end if;
  if v.status='in_progress' and v.deadline_at is not null and v.deadline_at<now() and not v.auto_submit then
    update public.assessment_attempts set status='expired' where access_token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
    return jsonb_build_object('ok',false,'message','The time limit has expired. Please contact CAG.');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'prompt',q.prompt,'question_type',q.question_type,
    'options',case when q.question_type='mcq' then q.options else '[]'::jsonb end,'points',q.points,'sort_order',q.sort_order)
    order by q.sort_order),'[]'::jsonb) into v_questions
    from public.assessment_questions q where q.assessment_id=v.assessment_id;
  return jsonb_build_object('ok',true,'status',v.status,'score',v.score,'candidate_name',v.candidate_name,
    'job_title',v.job_title,'title',v.title,'instructions',v.instructions,'assessment_type',v.assessment_type,
    'duration_minutes',v.duration_minutes,'auto_submit',v.auto_submit,'deadline_at',v.deadline_at,'questions',v_questions);
end;
$$;