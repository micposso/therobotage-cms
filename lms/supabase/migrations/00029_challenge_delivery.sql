-- No historical registrations are enrolled. Academy registrations remain scoped
-- to a program and cohort. Normalized email links challenge contacts to those rows.
-- Production 00027 introduced separate Academy permissions. Earlier development
-- checkouts store optional consent on registration rows instead.
do $$ begin
 if to_regclass('public.academy_contact_permissions') is not null then
   alter table public.academy_contact_permissions drop constraint academy_contact_permissions_purpose_check;
   alter table public.academy_contact_permissions add constraint academy_contact_permissions_purpose_check
     check (purpose in ('community','project_followup','rxdp_updates'));
 end if;
end $$;
create schema challenge;
revoke all on schema challenge from public, anon, authenticated;
create role challenge_service nologin noinherit;
grant challenge_service to authenticator;
grant usage on schema public to challenge_service;

create table challenge.settings (
 edition text primary key, live_enabled boolean not null default false,
 test_enabled boolean not null default false
);
insert into challenge.settings(edition) values ('2026');
-- Account rate limits apply across replicas and prompt sends.
create table challenge.provider_limits (
 mode text primary key, resume_at timestamptz not null
);
create table challenge.contacts (
 id uuid primary key default gen_random_uuid(), email text unique not null
 check (email=lower(trim(email)) and length(email) between 3 and 254),
 suppressed_reason text, rxdp_consented_at timestamptz
);
create table challenge.subscriptions (
 id uuid primary key default gen_random_uuid(), contact uuid not null references challenge.contacts,
 edition text not null references challenge.settings, mode text not null check(mode in ('test','live')),
 status text not null check(status in ('pending','active','unsubscribed','suppressed')),
 requested_at timestamptz not null default now(), confirmed_at timestamptz, activated_at timestamptz, unsubscribed_at timestamptz,
 first_name text, source text not null, utm jsonb not null, consent_version text not null,
 requested_rxdp boolean not null, generation int not null default 0, unique(contact,edition)
);
create table challenge.confirmations (
 id uuid primary key default gen_random_uuid(), subscription uuid not null references challenge.subscriptions,
 generation int not null, purpose text not null default 'confirm', rxdp boolean not null,
 consent_version text not null, created_at timestamptz not null default now(), expires_at timestamptz not null, consumed_at timestamptz,
 unique(subscription,generation)
);
create table challenge.jobs (
 id uuid primary key default gen_random_uuid(), logical_key text not null unique,
 subscription uuid not null references challenge.subscriptions, edition text not null, mode text not null,
 kind text not null check(kind in ('confirm','welcome','daily')), day int,
 generation int not null, token_id uuid references challenge.confirmations,
 snapshot timestamptz not null default now(), expires_at timestamptz not null,
 state text not null default 'queued', payload text, content_hash text, attempts int not null default 0,
 first_attempt_at timestamptz, retry_at timestamptz not null default now(), owner uuid, lease_until timestamptz,
 provider_id text unique, accepted_at timestamptz, delivered_at timestamptz, failure text
);
create unique index challenge_daily_once on challenge.jobs(subscription,edition,day) where kind='daily';
create index challenge_due on challenge.jobs(mode,retry_at) where state in ('queued','claimed');
create table challenge.receipts (
 event_id text primary key, provider_id text not null, event text not null, happened timestamptz not null,
 received_at timestamptz not null default now(), processed_at timestamptz
);
create index challenge_unmatched on challenge.receipts(provider_id) where processed_at is null;
create table challenge.throttle (ip text primary key, since timestamptz not null, requests int not null);
do $$ declare t text; begin
 foreach t in array array['contacts','subscriptions','confirmations','jobs','receipts','settings','throttle','provider_limits'] loop
 execute format('alter table challenge.%I enable row level security',t);
 execute format('revoke all on challenge.%I from public,anon,authenticated',t);
 end loop;
end $$;

create function challenge.allowed(s challenge.subscriptions) returns boolean
language sql stable set search_path='' as $$
 select exists(select 1 from challenge.settings e join challenge.contacts c on c.id=s.contact
 where e.edition=s.edition and case s.mode when 'live' then e.live_enabled else e.test_enabled end
 and c.suppressed_reason is null and not exists(select 1 from public.job_alert_subscribers a
 where lower(a.email::text)=c.email and a.status in ('bounced','complained')))
$$;

create function public.challenge_signup(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare c uuid; s challenge.subscriptions; t challenge.confirmations; job uuid; hits int;
begin
 if now()>=(p->>'end')::timestamptz then return '{"status":"ended"}'; end if;
 if not exists(select 1 from challenge.settings where edition=p->>'edition' and case p->>'mode' when 'live' then live_enabled else test_enabled end)
 then return '{"status":"error"}'; end if;
 insert into challenge.throttle as h values(p->>'ip',now(),1) on conflict(ip) do update set
 requests=case when h.since<now()-interval '1 hour' then 1 else h.requests+1 end,
 since=case when h.since<now()-interval '1 hour' then now() else h.since end returning requests into hits;
 if hits>10 then return '{"status":"limited"}'; end if;
 insert into challenge.contacts(email) values(p->>'email') on conflict(email) do nothing;
 select id into strict c from challenge.contacts where email=p->>'email' for update;
 insert into challenge.subscriptions(contact,edition,mode,status,first_name,source,utm,consent_version,requested_rxdp)
 values(c,p->>'edition',p->>'mode','pending',p->>'name',p->>'source',p->'utm','challenge-2026-v1',(p->>'rxdp')::boolean)
 on conflict(contact,edition) do nothing;
 select * into strict s from challenge.subscriptions where contact=c and edition=p->>'edition' for update;
 if s.mode<>p->>'mode' or s.status in ('active','suppressed') or not challenge.allowed(s) or exists
 (select 1 from challenge.confirmations where subscription=s.id and created_at>now()-interval '5 minutes')
 then return '{"status":"requested"}'; end if;
 update challenge.subscriptions set status='pending',generation=generation+1,requested_rxdp=(p->>'rxdp')::boolean
 where id=s.id returning * into s;
 update challenge.jobs set state='cancelled' where subscription=s.id and state in ('queued','claimed');
 insert into challenge.confirmations(subscription,generation,expires_at,rxdp,consent_version)
 values(s.id,s.generation,least(now()+interval '24 hours',(p->>'end')::timestamptz),s.requested_rxdp,s.consent_version) returning * into t;
 insert into challenge.jobs(logical_key,subscription,edition,mode,kind,generation,token_id,expires_at)
 values('confirm/'||t.id,s.id,s.edition,s.mode,'confirm',s.generation,t.id,t.expires_at) returning id into job;
 return jsonb_build_object('status','requested','job',job);
end $$;

create function public.challenge_confirm(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare t challenge.confirmations; s challenge.subscriptions; job uuid; at_time timestamptz;
begin
 select * into t from challenge.confirmations where id=(p->>'id')::uuid;
 if not found then return '{"status":"invalid"}'; end if;
 select * into s from challenge.subscriptions where id=t.subscription for update;
 select * into t from challenge.confirmations where id=t.id for update;
 at_time:=clock_timestamp();
 if t.generation<>s.generation or s.mode<>p->>'mode' then return '{"status":"invalid"}'; end if;
 if t.consumed_at is not null and s.status='active' then return '{"status":"already"}'; end if;
 if at_time>=(p->>'end')::timestamptz then return '{"status":"ended"}'; end if;
 if t.expires_at<=at_time or s.status<>'pending' or not challenge.allowed(s) then return '{"status":"invalid"}'; end if;
 update challenge.confirmations set consumed_at=at_time where id=t.id;
 update challenge.subscriptions set confirmed_at=at_time,activated_at=at_time,status='active' where id=s.id;
 if t.rxdp then
   update challenge.contacts set rxdp_consented_at=coalesce(rxdp_consented_at,at_time) where id=s.contact;
   if to_regclass('public.academy_contact_permissions') is not null then
     insert into public.academy_contact_permissions(email,purpose,version,source_page,granted_at)
     select email,'rxdp_updates',t.consent_version,'/challenges/12-days-of-rxd/'||s.edition,at_time
     from challenge.contacts where id=s.contact on conflict do nothing;
   end if;
 end if;
 insert into challenge.jobs(logical_key,subscription,edition,mode,kind,generation,snapshot,expires_at)
 values('welcome/'||t.id,s.id,s.edition,s.mode,'welcome',s.generation,at_time,at_time+interval '24 hours') returning id into job;
 return jsonb_build_object('status','confirmed','job',job);
end $$;

create function public.challenge_unsubscribe(p jsonb) returns boolean language plpgsql security definer set search_path='' as $$
begin
 update challenge.subscriptions set status=case when status='suppressed' then status else 'unsubscribed' end,
 unsubscribed_at=coalesce(unsubscribed_at,now()) where id=(p->>'id')::uuid;
 if not found then return false; end if;
 update challenge.jobs set state='cancelled' where subscription=(p->>'id')::uuid and state in ('queued','claimed');
 return true;
end $$;

create function public.challenge_poll(p jsonb) returns int language plpgsql security definer set search_path='' as $$
declare n int;
begin
 update challenge.jobs set state=case when first_attempt_at is not null then 'quarantined' else 'expired' end
 where mode=p->>'mode' and edition=p->>'edition' and state in ('queued','claimed')
 and (lease_until is null or lease_until<=now()) and (expires_at<=now() or first_attempt_at<=now()-interval '23 hours');
 insert into challenge.jobs(logical_key,subscription,edition,mode,kind,day,generation,expires_at)
 select 'daily/'||s.id||'/'||d.number,s.id,s.edition,s.mode,'daily',d.number,s.generation,d."expiresAt"
 from challenge.subscriptions s join challenge.contacts c on c.id=s.contact
 cross join jsonb_to_recordset(p->'schedule') as d(number int,"releaseAt" timestamptz,"expiresAt" timestamptz)
 where s.edition=p->>'edition' and s.mode=p->>'mode' and s.status='active' and challenge.allowed(s)
 and (s.mode='live' or (p->'allowlist') ? c.email)
 and s.activated_at<d."releaseAt" and d."releaseAt"<=now() and now()<d."expiresAt"
 and not exists(select 1 from challenge.jobs j where j.subscription=s.id and j.kind='daily' and j.day=d.number)
 order by s.id limit 1000 on conflict do nothing;
 get diagnostics n=row_count;
 delete from challenge.throttle where since<now()-interval '1 day';
 return n;
end $$;

create function challenge.eligible(j challenge.jobs,s challenge.subscriptions) returns boolean language sql stable set search_path='' as $$
 select j.generation=s.generation and challenge.allowed(s) and j.expires_at>now()+interval '10 seconds'
 and (j.first_attempt_at is null or j.first_attempt_at>now()-interval '23 hours')
 and s.status=case j.kind when 'confirm' then 'pending' else 'active' end
$$;
create function public.challenge_claim(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare job challenge.jobs; recipient text;
begin
 select j.* into job from challenge.jobs j join challenge.subscriptions s on s.id=j.subscription join challenge.contacts c on c.id=s.contact
 where j.mode=p->>'mode' and j.edition=p->>'edition'
 and not exists(select 1 from challenge.provider_limits l where l.mode=j.mode and l.resume_at>now()) and (j.mode='live' or (p->'allowlist') ? c.email)
 and (p->>'job' is null or j.id=(p->>'job')::uuid)
 and j.state in ('queued','claimed') and j.retry_at<=now() and (j.lease_until is null or j.lease_until<=now())
 and challenge.eligible(j,s) order by j.retry_at,j.id limit 1 for update of j skip locked;
 if not found then return null; end if;
 update challenge.jobs set owner=(p->>'owner')::uuid,lease_until=now()+interval '90 seconds',state='claimed'
 where id=job.id;
 select c.email into recipient from challenge.contacts c join challenge.subscriptions s on s.contact=c.id where s.id=job.subscription;
 return to_jsonb(job)||jsonb_build_object('email',recipient);
end $$;

create function public.challenge_prepare(p jsonb) returns text language plpgsql security definer set search_path='' as $$
declare saved text;
begin
 update challenge.jobs j set payload=coalesce(j.payload,p->>'payload'),content_hash=coalesce(j.content_hash,p->>'hash'),
 attempts=attempts+1,first_attempt_at=coalesce(first_attempt_at,now())
 from challenge.subscriptions s where j.subscription=s.id and j.id=(p->>'job')::uuid and j.owner=(p->>'owner')::uuid
 and not exists(select 1 from challenge.provider_limits l where l.mode=j.mode and l.resume_at>now())
 and j.state='claimed' and lease_until>now()+interval '10 seconds' and challenge.eligible(j,s)
 returning j.payload into saved;
 return saved;
end $$;

create function challenge.reconcile(mid text) returns void language plpgsql set search_path='' as $$
declare j challenge.jobs; r challenge.receipts; cid uuid;
begin
 select * into j from challenge.jobs where provider_id=mid for update;
 if not found then return; end if;
 for r in select * from challenge.receipts where provider_id=mid and processed_at is null order by happened loop
   if r.event in ('permanent_bounce','complaint','suppressed') then
     select contact into cid from challenge.subscriptions where id=j.subscription;
     update challenge.contacts set suppressed_reason=coalesce(suppressed_reason,r.event) where id=cid;
     update challenge.subscriptions set status='suppressed' where contact=cid;
     update challenge.jobs set state='cancelled' where subscription in (select id from challenge.subscriptions where contact=cid)
       and state in ('queued','claimed') and id<>j.id;
   end if;
   update challenge.jobs set
     delivered_at=case when r.event='delivered' then coalesce(delivered_at,r.happened) else delivered_at end,
     state=case when r.event in ('permanent_bounce','complaint','suppressed','failed','bounce') then 'failed'
       when r.event='delivered' and state<>'failed' then 'delivered' else state end,
     failure=case when r.event in ('permanent_bounce','complaint','suppressed','failed','bounce') then r.event else failure end
   where id=j.id;
   update challenge.receipts set processed_at=now() where event_id=r.event_id;
 end loop;
end $$;

create function public.challenge_event(p jsonb) returns boolean language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p->>'provider',0));
 insert into challenge.receipts(event_id,provider_id,event,happened) values(p->>'id',p->>'provider',p->>'event',(p->>'at')::timestamptz)
 on conflict do nothing;
 -- A signed message tag can identify an accepted send even when its caller crashed.
 update challenge.jobs set provider_id=p->>'provider',accepted_at=coalesce(accepted_at,now()),state='accepted',lease_until=null
 where id=(p->>'job')::uuid and provider_id is null and first_attempt_at is not null;
 perform challenge.reconcile(p->>'provider');
 return true;
end $$;

create function public.challenge_finish(p jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare j challenge.jobs; outcome text:=p->>'state';
begin
 if outcome='accepted' then perform pg_advisory_xact_lock(hashtextextended(p->>'provider',0)); end if;
 select * into j from challenge.jobs where id=(p->>'job')::uuid and owner=(p->>'owner')::uuid for update;
 if not found or j.provider_id is not null then return false; end if;
 if outcome='accepted' then
   update challenge.jobs set provider_id=p->>'provider',accepted_at=now(),state='accepted',lease_until=null where id=j.id;
   perform challenge.reconcile(p->>'provider');
 elsif j.state='claimed' then
   if p->>'reason' in ('provider_429','contact_lookup_429') then
     insert into challenge.provider_limits as l values(j.mode,now()+make_interval(secs=>(p->>'delay')::int))
     on conflict(mode) do update set resume_at=greatest(l.resume_at,excluded.resume_at);
   end if;
   update challenge.jobs set state=outcome,retry_at=now()+make_interval(secs=>(p->>'delay')::int),
     failure=p->>'reason',lease_until=null,owner=null where id=j.id;
 end if;
 return true;
end $$;

do $$ declare op text; begin
 foreach op in array array['signup','confirm','unsubscribe','poll','claim','prepare','event','finish'] loop
 execute format('revoke all on function public.challenge_%I(jsonb) from public,anon,authenticated',op);
 execute format('grant execute on function public.challenge_%I(jsonb) to challenge_service,service_role',op);
 end loop;
end $$;

create function public.challenge_available(p jsonb) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from challenge.settings where edition=p->>'edition'
   and case p->>'mode' when 'test' then test_enabled when 'live' then live_enabled else false end)
$$;
revoke all on function public.challenge_available(jsonb) from public, anon, authenticated;
grant execute on function public.challenge_available(jsonb) to challenge_service, service_role;
