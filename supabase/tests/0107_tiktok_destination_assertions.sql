-- Disposable local database only; fixtures and role changes are rolled back.
begin;
select public.assert_portal_security();
do $$
declare u text;
begin
  foreach u in array array[
    'http://www.tiktok.com/@kanset/video/7714324333912522753',
    'https://www.tiktok.com.evil.test/@kanset/video/7714324333912522753',
    'https://www.tiktok.com@evil.test/@kanset/video/7714324333912522753',
    'https://www.tiktok.com/@kanset',
    'https://www.tiktok.com/tiktokstudio/content',
    'https://vm.tiktok.com/short/',
    'https://www.tiktok.com/@kanset/video/not-an-id'
  ] loop
    if public.portal_provider_url_valid('tiktok',u,'live') then
      raise exception 'unsafe/non-post URL accepted: %',u;
    end if;
  end loop;
  if not public.portal_provider_url_valid('tiktok','https://www.tiktok.com/tiktokstudio/content','schedule')
    or public.portal_provider_url_valid('tiktok','https://www.tiktok.com/@kanset/video/7714324333912522753','schedule') then
    raise exception 'TikTok schedule/publication purposes mixed';
  end if;
end;
$$;
insert into auth.users(id,email) values('00000000-0000-0000-0000-000000001207','tiktok-owner@example.com');
insert into public.client_users(client_id,auth_user_id,email,can_decide,can_submit_requests)
select id,'00000000-0000-0000-0000-000000001207','tiktok-owner@example.com',true,true from public.clients where slug='kanset';

do $$
declare c uuid := (select id from public.clients where slug='kanset'); f text; item uuid;
begin
  foreach f in array array['client_portal_launch','client_mutations','agency_mutations'] loop
    perform public.set_portal_feature_switch(null,f,true,'TikTok local test','thedot-admin','tiktok-global-'||f);
    perform public.set_portal_feature_switch(c,f,true,'TikTok local test','thedot-admin','tiktok-client-'||f);
  end loop;
  perform public.sync_content_item_versions(jsonb_build_array(jsonb_build_object(
    'client_id',c,'content_id','tiktok-local-fixture','version',1,'title','TikTok local fixture',
    'format','reel','pillar','test','platforms',jsonb_build_array('instagram','tiktok'),'planned_date','2027-07-20',
    'drive_url','https://drive.google.com/open?id=tiktok-test','fact_check','confirmed','fact_check_scope','not_applicable',
    'fact_check_exemption','Synthetic test with no factual claim.','fact_check_ledger','[]'::jsonb,
    'client_body','Caption.','copy_blocks','[{"key":"social-caption","label":"Caption","body":"Caption."}]'::jsonb,
    'source_path','fixture:tiktok.md','producer','studio'
  )));
  select id into strict item from public.content_items where client_id=c and content_id='tiktok-local-fixture';
  perform public.set_content_review_asset(c,'tiktok-local-fixture',1,'tiktok-cover','TikTok cover','tiktok','cover',
    'https://drive.google.com/open?id=tiktok-cover',1080,1920,'not_applicable',null,'thedot-admin','tiktok-cover',null,null);
  perform public.mark_content_ready(item,1);
  if exists(select 1 from public.content_schedule_targets where content_id=item) then
    raise exception 'release invented posting authority before decision';
  end if;
  perform set_config('portal_test.tiktok_item',item::text,true);
end;
$$;
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000001207';
select public.record_content_decision(current_setting('portal_test.tiktok_item')::uuid,1,'approved',null);
reset role;
do $$
declare
  c uuid := (select id from public.clients where slug='kanset');
  item uuid := current_setting('portal_test.tiktok_item')::uuid;
  target uuid; evidence uuid; observation uuid; again uuid; report uuid; metric jsonb;
begin
  if (select count(*) from public.content_schedule_targets where content_id=item) <> 2
    or not exists(select 1 from public.content_publication_targets where content_id=item and destination='tiktok') then
    raise exception 'TikTok targets missing or duplicated';
  end if;
  select id into strict target from public.content_schedule_targets where content_id=item and destination='tiktok';
  perform public.confirm_schedule_target(target,'2027-07-20 16:00+00',null,null,null,'thedot-admin','tiktok-schedule');
  if exists(select 1 from public.content_publication_targets where content_id=item and status='live') then
    raise exception 'booking invented live publication';
  end if;
  evidence := public.register_publication_evidence(c,'thedot-admin','reviewed_link',null,
    'https://www.tiktok.com/@kanset/video/7714324333912522753',null,now(),null,null,null,'tiktok-evidence');
  select id into strict target from public.content_publication_targets where content_id=item and destination='tiktok';
  observation := public.record_publication_observation(target,'live',
    'https://www.tiktok.com/@kanset/video/7714324333912522753',now()-interval '1 minute','public',
    evidence,'thedot-admin','manual','verified',null,'TikTok local fixture',null,'tiktok-post',null,null);
  again := public.record_publication_observation(target,'live',
    'https://www.tiktok.com/@kanset/video/7714324333912522753',now()-interval '1 minute','public',
    evidence,'thedot-admin','manual','verified',null,'TikTok local fixture',null,'tiktok-post',null,null);
  if observation is distinct from again
    or exists(select 1 from public.content_publication_targets where content_id=item and destination='instagram' and status='live') then
    raise exception 'publication retry duplicated evidence or completed another destination';
  end if;
  metric := '{"followers":{"value":null},"reach":{"value":null},"views":{"value":12},"interactions":{"value":null},"comments":{"value":0},"shares":{"value":0}}';
  report := public.upsert_portal_report_snapshot(c,'2026-12-01','2026-12-31','tiktok',1,metric,
    'Missing native figures remain unavailable.','2027-01-01 12:00+00','platform_ui','private:tiktok-test',
    encode(extensions.digest(metric::text,'sha256'),'hex'),'thedot-admin','tiktok-report');
  if not exists(select 1 from public.report_snapshots where id=report and platform='tiktok' and metrics->'reach'->'value'='null'::jsonb) then
    raise exception 'TikTok report or missing-value semantics lost';
  end if;
end;
$$;
-- A different signed-in subject cannot see or decide the fixture; anonymous helpers remain private.
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000009999';
do $$
begin
  if exists(select 1 from public.content_with_state where id=current_setting('portal_test.tiktok_item')::uuid) then
    raise exception 'foreign subject can read TikTok content';
  end if;
  begin
    perform public.record_content_decision(current_setting('portal_test.tiktok_item')::uuid,1,'approved',null);
    raise exception 'foreign subject approved content';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
rollback;
