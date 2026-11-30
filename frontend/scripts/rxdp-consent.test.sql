-- Run after migrations 24–27 in a disposable PostgreSQL database.
begin;
set local role academy_interest_service;
do $$
declare
  quote jsonb;
begin
  if not public.record_academy_permission('rxdp-test@example.invalid','community','/es/learn/rxdp') then
    raise exception 'Expected new membership';
  end if;
  perform public.record_academy_permission('rxdp-test@example.invalid','community','/learn/rxdp');
  quote := public.record_academy_interest_with_permission(
    'RPDP','1.0','2027-02','rxdp-test@example.invalid','Test Contact','student',null,false,
    '/learn/rxdp','{}',now()-interval '1 hour',now()+interval '1 hour','founding-test','standard-test',
    19900,25000,'USD',7);
  if quote->>'tuitionMinor' <> '19900' or quote->>'invitationDays' <> '7' then
    raise exception 'Unexpected founding quote';
  end if;
  quote := public.record_academy_interest_offer(
    'RPDP','1.0','2027-02','rxdp-test@example.invalid','Test Contact','professional',null,false,
    '/learn/rpdp','{}',now()-interval '2 hours',now()-interval '1 hour','founding-test','standard-test',
    39900,49900,'USD',7);
  if quote->>'tuitionMinor' <> '19900' or quote->>'firstRegistration' <> 'false' then
    raise exception 'Lost original quote on repeat registration';
  end if;
end;
$$;
reset role;
do $$ begin
  if (select count(*) from public.academy_contact_permissions where email='rxdp-test@example.invalid') <> 2 or
    not exists (select 1 from public.academy_contact_permissions where email='rxdp-test@example.invalid'
      and purpose='community' and source_page='/es/learn/rxdp' and granted_at is not null and version='2026-11-v1') then
    raise exception 'Consent purpose, source, timestamp, version or deduplication failed';
  end if;
  if not exists (select 1 from public.academy_interest_registrations where email='rxdp-test@example.invalid' and marketing_consent=false) then
    raise exception 'Independent course and general marketing preferences were not preserved';
  end if;
end; $$;
update public.academy_contact_permissions set withdrawn_at=now() where email='rxdp-test@example.invalid' and purpose='community';
set local role academy_interest_service;
do $$ begin
  if public.record_academy_permission('rxdp-test@example.invalid','community','/learn/rxdp') then
    raise exception 'A repeat signup reactivated a withdrawn permission';
  end if;
end; $$;
rollback;
