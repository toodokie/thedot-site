-- Keep a review open independently of the agency authorization and provider booking.
begin;
set local lock_timeout = '5s';

create function public.agency_keep_review_open(
  p_content_id uuid, p_content_version integer, p_reason text, p_actor_key text, p_idempotency_key uuid
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_item public.content_items%rowtype;
  v_receipt public.portal_command_receipts%rowtype;
  v_actor_name text;
  v_title text;
  v_fingerprint text;
  v_response jsonb;
  v_reason text := pg_catalog.btrim(p_reason);
begin
  if p_content_version is null or p_content_version < 1 or p_idempotency_key is null
     or v_reason is null or pg_catalog.char_length(v_reason) not between 10 and 2000
     or not public.portal_client_summary_shape_valid(v_reason)
     or pg_catalog.lower(v_reason) not like 'agency review authorized by anastasia:%' then
    raise exception 'invalid optional review request';
  end if;

  select a.display_name into v_actor_name from public.agency_actors a
  where a.actor_key = p_actor_key and a.active;
  if not found then raise exception 'unknown or inactive agency actor'; end if;

  select * into v_item from public.content_items ci where ci.id = p_content_id for update;
  if not found then raise exception 'content item not found'; end if;
  if not public.portal_feature_enabled(v_item.client_id, 'agency_mutations') then
    raise exception 'agency_mutations_disabled' using errcode = '42501';
  end if;

  v_fingerprint := pg_catalog.encode(extensions.digest(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array(p_content_id, p_content_version, v_reason, p_actor_key)::text,
    'UTF8'), 'sha256'), 'hex');
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'agency-keep-review-open:' || v_item.client_id::text || ':' || p_idempotency_key::text, 0));
  select * into v_receipt from public.portal_command_receipts r
  where r.client_id = v_item.client_id and r.idempotency_key = p_idempotency_key::text;
  if found then
    if v_receipt.command_type <> 'agency_keep_review_open' or v_receipt.request_fingerprint <> v_fingerprint then
      raise exception 'idempotency key reused with different request';
    end if;
    return v_receipt.response;
  end if;

  if v_item.archived_at is not null or v_item.publication_locked_version is not null
     or v_item.first_live_at is not null or v_item.status not in ('approved', 'scheduled')
     or v_item.revision_in_progress
     or v_item.client_visible_version is distinct from p_content_version
     or v_item.working_version is distinct from p_content_version then
    raise exception 'only the current, unpublished courtesy version can remain open for review';
  end if;
  if not exists (
    select 1 from public.content_courtesy_releases r
    where r.client_id = v_item.client_id and r.content_id = p_content_id and r.content_version = p_content_version
  ) or exists (
    select 1 from public.approvals a
    where a.client_id = v_item.client_id and a.content_id = p_content_id and a.content_version = p_content_version
  ) or exists (
    select 1 from public.content_change_requests r
    where r.client_id = v_item.client_id and r.content_id = p_content_id and r.request_type = 'edit'
      and r.status in ('pending', 'applying', 'prepared', 'conflicted')
  ) then
    raise exception 'optional review needs an agency authorization and no client decision or open edits';
  end if;

  if v_item.review_ready_at is null then
    select cv.title into strict v_title from public.content_item_versions cv
    where cv.client_id = v_item.client_id and cv.content_item_id = p_content_id and cv.version = p_content_version;
    update public.content_items
    set review_ready_at = pg_catalog.now(), updated_at = pg_catalog.now()
    where id = p_content_id;
    insert into public.activity_log (
      client_id, content_id, content_version, event_type, title, summary, actor_type, actor_name
    ) values (
      v_item.client_id, p_content_id, p_content_version, 'needs_review',
      'Available for review: ' || v_title, null, 'anastasia', v_actor_name
    );
  end if;

  v_response := pg_catalog.jsonb_build_object('content_id', p_content_id, 'content_version', p_content_version,
    'outcome', case when v_item.review_ready_at is null then 'opened' else 'unchanged' end);
  insert into public.portal_command_receipts (client_id, command_type, idempotency_key, request_fingerprint, response)
  values (v_item.client_id, 'agency_keep_review_open', p_idempotency_key::text, v_fingerprint, v_response);
  return v_response;
end;
$$;
revoke all on function public.agency_keep_review_open(uuid,integer,text,text,uuid) from public, anon, authenticated;
grant execute on function public.agency_keep_review_open(uuid,integer,text,text,uuid) to service_role;

-- Existing scheduling, publication and authorization paths retain their original inputs.
-- The client status prioritizes the outstanding review over an ordinary booking.
do $migration$
declare
  v_definition text;
  v_match text := 'WHEN schedule.schedule_state = ''partially_scheduled''::text THEN';
  v_approval_guard text := 'v_ci.status <> ''draft'' or v_ci.review_ready_at is null';
  v_first_live_write text := 'first_live_at = p_published_at, first_live_observation_id = v_observation_id,';
begin
  select pg_catalog.pg_get_viewdef('public.content_with_state'::pg_catalog.regclass, true) into v_definition;
  if v_definition is null or pg_catalog.strpos(v_definition, v_match) = 0 then
    raise exception 'content review state projection changed';
  end if;
  v_definition := pg_catalog.replace(v_definition, v_match,
    'WHEN ci.status IN (''approved'', ''scheduled'') AND ci.review_ready_at IS NOT NULL
       AND decision.state IS NULL THEN ''needs_review''::text' || chr(10) || v_match);
  execute 'create or replace view public.content_with_state with (security_invoker=true) as ' || v_definition;

  -- The wrapped approval, media, membership and outstanding-draft checks still apply.
  select pg_catalog.pg_get_functiondef(
    'public.portal_core_record_content_decision(uuid,integer,text,text)'::pg_catalog.regprocedure
  ) into v_definition;
  if v_definition is null or pg_catalog.strpos(v_definition, v_approval_guard) = 0 then
    raise exception 'core approval guard changed';
  end if;
  v_definition := pg_catalog.replace(v_definition, v_approval_guard,
    'v_ci.status not in (''draft'', ''approved'', ''scheduled'')
       or v_ci.publication_locked_version is not null or v_ci.first_live_at is not null
       or (v_ci.status <> ''draft'' and exists (
         select 1 from public.approvals a where a.client_id = v_ci.client_id
           and a.content_id = v_ci.id and a.content_version = p_content_version
       ))
       or v_ci.review_ready_at is null');
  execute v_definition;

  -- First verified publication closes the review. Use the existing lock writer so a
  -- later unavailable provider link cannot put an already-published version back in review.
  select pg_catalog.pg_get_functiondef(
    'public.record_publication_observation(uuid,text,text,timestamp with time zone,text,uuid,text,text,text,text,text,text,text,uuid,text)'::pg_catalog.regprocedure
  ) into v_definition;
  if v_definition is null or pg_catalog.strpos(v_definition, v_first_live_write) = 0 then
    raise exception 'publication lock writer changed';
  end if;
  execute pg_catalog.replace(v_definition, v_first_live_write, v_first_live_write || ' review_ready_at = null,');
end;
$migration$;

select public.assert_portal_security();
commit;
