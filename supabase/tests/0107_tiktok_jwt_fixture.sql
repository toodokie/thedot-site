do $$ begin if current_database() not in ('tiktok_fresh','tiktok_upgrade') then raise exception 'Disposable TikTok database required'; end if; end $$;
-- Local disposable PostgREST fixture, never run against production.
-- The bootstrap auth.uid() accepts SQL-test legacy claims; match modern PostgREST claims too.
create or replace function auth.uid() returns uuid language sql stable as $$
 select coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),
   nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid
$$;
create role tiktok_test_authenticator login noinherit;
grant anon, authenticated to tiktok_test_authenticator;
insert into auth.users(id,email) values
 ('00000000-0000-0000-0000-000000002107','tiktok-jwt-a@example.com'),
 ('00000000-0000-0000-0000-000000003107','tiktok-jwt-b@example.com');
insert into public.clients(name,slug) values('TikTok JWT B','tiktok-jwt-b');
insert into public.client_users(client_id,auth_user_id,email,can_decide,can_submit_requests)
 select id,'00000000-0000-0000-0000-000000002107','tiktok-jwt-a@example.com',true,true from public.clients where slug='kanset';
insert into public.client_users(client_id,auth_user_id,email,can_decide,can_submit_requests)
 select id,'00000000-0000-0000-0000-000000003107','tiktok-jwt-b@example.com',true,true from public.clients where slug='tiktok-jwt-b';
do $$
declare c record; f text;
begin
 foreach f in array array['client_portal_launch','client_mutations','agency_mutations'] loop
  perform public.set_portal_feature_switch(null,f,true,'Local JWT fixture','thedot-admin','jwt-global-'||f);
  for c in select id,slug from public.clients where slug in ('kanset','tiktok-jwt-b') loop
   perform public.set_portal_feature_switch(c.id,f,true,'Local JWT fixture','thedot-admin','jwt-'||c.slug||'-'||f);
  end loop;
 end loop;
 for c in select id,slug from public.clients where slug in ('kanset','tiktok-jwt-b') loop
  perform public.sync_content_item_versions(jsonb_build_array(jsonb_build_object(
   'client_id',c.id,'content_id',case when c.slug='kanset' then 'tiktok-jwt-a' else 'tiktok-jwt-b' end,
   'version',1,'title','TikTok JWT fixture','format','reel','pillar','test','platforms',jsonb_build_array('tiktok'),
   'planned_date','2027-07-20','drive_url','https://drive.google.com/open?id=jwt-test',
   'fact_check','confirmed','fact_check_scope','not_applicable','fact_check_exemption','Synthetic local test.',
   'fact_check_ledger','[]'::jsonb,'client_body','Caption.',
   'copy_blocks','[{"key":"social-caption","label":"Caption","body":"Caption."}]'::jsonb,
   'source_path','fixture:jwt-'||c.slug||'.md','producer','studio')));
 end loop;
 perform public.mark_content_ready((select id from public.content_items where content_id='tiktok-jwt-a'),1);
 perform public.mark_content_ready((select id from public.content_items where content_id='tiktok-jwt-b'),1);
end;
$$;
