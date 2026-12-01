-- TikTok is an additional destination on an existing version, not a new approval or posting grant.
begin;
set local lock_timeout = '5s';
select public.assert_portal_security();
alter function public.assert_portal_security() rename to assert_portal_pre_tiktok_security;
revoke all on function public.assert_portal_pre_tiktok_security() from public, anon, authenticated;
grant execute on function public.assert_portal_pre_tiktok_security() to service_role;

-- Keep every prior provider boundary byte-for-byte in a private helper. Replace the original
-- function in place so table constraints retain its OID and use the new TikTok branch too.
do $copy$
declare v_def text;
begin
  select pg_catalog.pg_get_functiondef('public.portal_provider_url_valid(text,text,text)'::pg_catalog.regprocedure) into v_def;
  if pg_catalog.strpos(v_def, 'FUNCTION public.portal_provider_url_valid(') = 0 then
    raise exception 'provider URL definition changed';
  end if;
  execute pg_catalog.replace(v_def, 'FUNCTION public.portal_provider_url_valid(', 'FUNCTION public.portal_pre_tiktok_provider_url_valid(');
end;
$copy$;
revoke all on function public.portal_pre_tiktok_provider_url_valid(text,text,text) from public, anon, authenticated, service_role;

create or replace function public.portal_provider_url_valid(p_destination text, p_url text, p_purpose text)
returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p_destination is distinct from 'tiktok' then
    return public.portal_pre_tiktok_provider_url_valid(p_destination,p_url,p_purpose);
  end if;
  if p_url is null or pg_catalog.char_length(p_url) not between 1 and 2048
     or p_url ~ '[[:space:][:cntrl:]]' or p_purpose is null then return false; end if;
  -- Only canonical public video permalinks prove a publication. Resolve short links before
  -- recording evidence; profiles, sound pages, studio pages and lookalike hosts are not posts.
  if p_purpose = 'live' then
    return p_url ~ '^https://(www[.])?tiktok[.]com/@[A-Za-z0-9._]+/video/[0-9]{10,25}([?#][^[:space:][:cntrl:]]*)?$';
  elsif p_purpose = 'schedule' then
    return p_url ~ '^https://(www[.])?tiktok[.]com/(tiktokstudio|creator-center)(/[^[:space:][:cntrl:]]*)?([?][^[:space:][:cntrl:]]*)?$'
      or p_url ~ '^https://business[.]tiktok[.]com/[^[:space:][:cntrl:]]*$';
  end if;
  return false;
end;
$$;
revoke all on function public.portal_provider_url_valid(text,text,text) from public, anon, authenticated, service_role;

create or replace function public.portal_schedule_destination(p_platform text)
returns text language sql immutable set search_path = '' as $$
  select case pg_catalog.lower(pg_catalog.btrim(p_platform))
    when 'instagram' then 'instagram' when 'facebook' then 'facebook'
    when 'youtube' then 'youtube' when 'youtube shorts' then 'youtube'
    when 'youtube_shorts' then 'youtube' when 'youtube-shorts' then 'youtube'
    when 'linkedin' then 'linkedin' when 'linked in' then 'linkedin'
    when 'tiktok' then 'tiktok' when 'squarespace' then 'squarespace'
    when 'website' then 'squarespace' when 'blog' then 'squarespace'
    when 'other' then 'other' else null end
$$;
revoke all on function public.portal_schedule_destination(text) from public, anon, authenticated, service_role;

-- Widen only destination/channel vocabularies. Existing tenant/version FKs, evidence
-- immutability, approval, release, pending-edit and notification machinery are unchanged.
alter table public.content_schedule_targets drop constraint content_schedule_targets_destination_check;
alter table public.content_schedule_targets add constraint content_schedule_targets_destination_check check (destination in ('instagram','facebook','youtube','linkedin','tiktok','squarespace','other'));
alter table public.content_schedule_request_attempts drop constraint content_schedule_request_attempts_destination_check;
alter table public.content_schedule_request_attempts add constraint content_schedule_request_attempts_destination_check check (destination in ('instagram','facebook','youtube','linkedin','tiktok','squarespace','other'));
alter table public.content_publication_targets drop constraint content_publication_targets_destination_check;
alter table public.content_publication_targets add constraint content_publication_targets_destination_check check (destination in ('instagram','facebook','youtube','linkedin','tiktok','squarespace','other'));
alter table public.historical_publication_import_entries drop constraint historical_publication_import_entries_destination_check;
alter table public.historical_publication_import_entries add constraint historical_publication_import_entries_destination_check check (destination in ('instagram','facebook','youtube','linkedin','tiktok','squarespace','other'));
alter table public.content_production_gates drop constraint content_production_gates_dest_check;
alter table public.content_production_gates add constraint content_production_gates_dest_check check (dest in ('instagram','facebook','youtube','linkedin','tiktok','squarespace'));
alter table public.production_gate_events drop constraint production_gate_events_dest_check;
alter table public.production_gate_events add constraint production_gate_events_dest_check check (dest in ('instagram','facebook','youtube','linkedin','tiktok','squarespace'));
alter table public.report_snapshots drop constraint report_snapshots_platform_check;
alter table public.report_snapshots add constraint report_snapshots_platform_check check (platform in ('instagram','facebook','youtube','linkedin','tiktok','website'));
alter table public.content_review_assets drop constraint content_review_assets_channel_check;
alter table public.content_review_assets add constraint content_review_assets_channel_check check (channel in ('social','youtube','tiktok','website'));

-- Audit current definitions instead of replacing historical migrations or bypassing guards.
do $rewrite$
declare r record; v_def text;
begin
  for r in select * from (values
    ('public.portal_content_request_payload_valid(text,jsonb)', '(''instagram'',''facebook'',''youtube'',''linkedin'',''squarespace'',''other'')', '(''instagram'',''facebook'',''youtube'',''linkedin'',''tiktok'',''squarespace'',''other'')'),
    ('public.request_content_create(uuid,text,text,text[],date,text,uuid)', '(''instagram'',''facebook'',''youtube'',''linkedin'',''squarespace'',''other'')', '(''instagram'',''facebook'',''youtube'',''linkedin'',''tiktok'',''squarespace'',''other'')'),
    ('public.add_content_agency_override_destination(uuid,integer,text,text,text,uuid)', '(''instagram'',''facebook'',''youtube'',''linkedin'',''squarespace'')', '(''instagram'',''facebook'',''youtube'',''linkedin'',''tiktok'',''squarespace'')'),
    ('public.set_content_review_asset(uuid,text,integer,text,text,text,text,text,integer,integer,text,text,text,text,text,text)', '(''social'',''youtube'',''website'')', '(''social'',''youtube'',''tiktok'',''website'')')
  ) as changes(signature, old_text, new_text)
  loop
    select pg_catalog.pg_get_functiondef(r.signature::pg_catalog.regprocedure) into v_def;
    if v_def is null or pg_catalog.strpos(v_def,r.old_text) = 0 then
      raise exception 'TikTok allowlist drift: %',r.signature;
    end if;
    execute pg_catalog.replace(v_def,r.old_text,r.new_text);
  end loop;
end;
$rewrite$;

create function public.assert_portal_tiktok_security()
returns void language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if public.portal_schedule_destination(' TikTok ') is distinct from 'tiktok'
     or public.portal_schedule_destination('unconfigured-network') is not null
     or not public.portal_provider_url_valid('tiktok','https://www.tiktok.com/@kanset/video/7714324333912522753','live')
     or public.portal_provider_url_valid('tiktok','https://www.tiktok.com/@kanset','live')
     or public.portal_provider_url_valid('tiktok','https://www.tiktok.com.evil.test/@kanset/video/7714324333912522753','live')
     or public.portal_provider_url_valid('tiktok','https://www.tiktok.com/tiktokstudio/content','live') then
    raise exception 'TikTok destination or permalink validation failed';
  end if;
  for r in select * from (values
    ('content_schedule_targets','destination_check'),('content_schedule_request_attempts','destination_check'),
    ('content_publication_targets','destination_check'),('historical_publication_import_entries','destination_check'),
    ('content_production_gates','dest_check'),('production_gate_events','dest_check'),
    ('report_snapshots','platform_check'),('content_review_assets','channel_check')
  ) as checks(table_name,suffix)
  loop
    if not exists(select 1 from pg_catalog.pg_constraint c
      where c.conrelid=('public.'||r.table_name)::pg_catalog.regclass
        and c.conname=r.table_name||'_'||r.suffix
        and pg_catalog.pg_get_constraintdef(c.oid) like '%tiktok%') then
      raise exception 'TikTok constraint missing: %',r.table_name;
    end if;
  end loop;
  if pg_catalog.has_function_privilege('anon','public.portal_provider_url_valid(text,text,text)','EXECUTE')
    or pg_catalog.has_function_privilege('authenticated','public.portal_provider_url_valid(text,text,text)','EXECUTE')
    or pg_catalog.has_function_privilege('service_role','public.portal_provider_url_valid(text,text,text)','EXECUTE')
    or pg_catalog.has_function_privilege('authenticated','public.portal_pre_tiktok_provider_url_valid(text,text,text)','EXECUTE') then
    raise exception 'private provider helpers exposed';
  end if;
end;
$$;
revoke all on function public.assert_portal_tiktok_security() from public, anon, authenticated;
grant execute on function public.assert_portal_tiktok_security() to service_role;
create function public.assert_portal_security()
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.assert_portal_pre_tiktok_security();
  perform public.assert_portal_tiktok_security();
end;
$$;
revoke all on function public.assert_portal_security() from public, anon, authenticated;
grant execute on function public.assert_portal_security() to service_role;
select public.assert_portal_security();
commit;
