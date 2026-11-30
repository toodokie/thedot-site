-- Run against a disposable database after the full migration sequence.
begin;
insert into auth.users (id, email)
values ('00000000-0000-0000-0000-000000001106', 'optional-review@example.com');
insert into public.client_users (client_id, auth_user_id, email, name, can_decide, can_submit_requests)
select id, '00000000-0000-0000-0000-000000001106', 'optional-review@example.com', 'Optional review test', true, true
from public.clients where slug = 'kanset';

do $$
declare
  v_client uuid := (select id from public.clients where slug='kanset');
  v_feature text;
  v_item uuid;
begin
  foreach v_feature in array array['client_portal_launch','client_mutations','agency_mutations'] loop
    perform public.set_portal_feature_switch(null, v_feature, true, 'Optional review fixture',
      'thedot-admin', 'optional-review-global-' || v_feature);
    perform public.set_portal_feature_switch(v_client, v_feature, true, 'Optional review fixture',
      'thedot-admin', 'optional-review-tenant-' || v_feature);
  end loop;
  perform public.sync_content_item_versions(jsonb_build_array(jsonb_build_object(
    'client_id', v_client, 'content_id', 'scheduled-optional-review-fixture', 'version', 1,
    'title', 'Scheduled optional review fixture', 'format', 'post', 'pillar', 'test',
    'platforms', jsonb_build_array('instagram'), 'planned_date', '2027-07-20',
    'drive_url', 'https://drive.google.com/open?id=optional-review-fixture',
    'fact_check', 'confirmed', 'fact_check_scope', 'not_applicable',
    'fact_check_exemption', 'Synthetic test without a factual claim.', 'fact_check_ledger', '[]'::jsonb,
    'client_body', 'Example caption.', 'copy_blocks', '[{"key":"caption","label":"Caption","body":"Example caption."}]'::jsonb,
    'source_path', 'fixture:scheduled-optional-review.md', 'producer', 'studio'
  )));
  select id into strict v_item from public.content_items where content_id='scheduled-optional-review-fixture';

  perform public.mark_content_ready(v_item, 1);
  perform public.record_content_courtesy_release(v_item, 1, 'Courtesy authorized for this studio test.',
    'thedot-admin', '00000000-0000-0000-0000-000000001107');
  update public.content_schedule_targets
  set status='scheduled', scheduled_at='2027-07-20 14:00:00+00', verified_at=now(), source_type='manual'
  where content_id=v_item;

  if not exists (select 1 from public.content_with_state where id=v_item and client_state='scheduled') then
    raise exception 'Courtesy release without optional review did not remain scheduled';
  end if;

  if has_function_privilege('authenticated', 'public.agency_keep_review_open(uuid,integer,text,text,uuid)', 'execute')
     or has_function_privilege('anon', 'public.agency_keep_review_open(uuid,integer,text,text,uuid)', 'execute')
     or not has_function_privilege('service_role', 'public.agency_keep_review_open(uuid,integer,text,text,uuid)', 'execute') then
    raise exception 'Optional review command has incorrect grants';
  end if;
  perform set_config('portal_test.optional_review_item', v_item::text, true);
end;
$$;

set local role service_role;
do $$
declare
  v_item uuid := current_setting('portal_test.optional_review_item')::uuid;
  v_reason text := 'Agency review authorized by Anastasia: keep the existing posting slot.';
  v_key uuid := '00000000-0000-0000-0000-000000001108';
  v_response jsonb;
begin
  v_response := public.agency_keep_review_open(v_item, 1, v_reason, 'thedot-admin', v_key);
  if v_response->>'outcome' is distinct from 'opened'
     or public.agency_keep_review_open(v_item, 1, v_reason, 'thedot-admin', v_key) is distinct from v_response then
    raise exception 'Optional review could not be opened idempotently';
  end if;
end;
$$;
reset role;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000001106';
do $$
declare
  v_item uuid := current_setting('portal_test.optional_review_item')::uuid;
begin
  if not exists (
    select 1 from public.content_with_state where id=v_item
      and client_state='needs_review' and schedule_state='scheduled' and current_decision is null
  ) then raise exception 'The client cannot see the open review and existing slot together'; end if;
  perform public.record_content_decision(v_item, 1, 'approved', null);
  if not exists (
    select 1 from public.content_with_state where id=v_item
      and client_state='scheduled' and schedule_state='scheduled' and current_decision='approved'
  ) then raise exception 'Client approval did not close review and keep the booking'; end if;
end;
$$;
reset role;

do $$
declare
  v_item uuid := current_setting('portal_test.optional_review_item')::uuid;
begin
  if not exists (select 1 from public.content_schedule_targets where content_id=v_item
                  and status='scheduled' and scheduled_at='2027-07-20 14:00:00+00')
     or not exists (select 1 from public.content_courtesy_releases where content_id=v_item and content_version=1) then
    raise exception 'Opening review or client approval changed the existing schedule or authorization';
  end if;
end;
$$;
rollback;
