-- Separate consent purposes from historical interest quotes and marketing preferences.
-- A conflicting opt-out is never reactivated by a public form submission.
create table public.academy_contact_permissions (
  email text not null check (email = lower(btrim(email)) and length(email) between 1 and 254),
  purpose text not null check (purpose in ('community', 'project_followup')),
  version text not null,
  source_page text not null,
  granted_at timestamptz not null default clock_timestamp(),
  withdrawn_at timestamptz,
  primary key (email, purpose, version)
);
alter table public.academy_contact_permissions enable row level security;
revoke all on public.academy_contact_permissions from public, anon, authenticated;

create function public.record_academy_permission(p_email text, p_purpose text, p_source_page text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.academy_contact_permissions(email, purpose, version, source_page)
  values (p_email, p_purpose, '2026-11-v1', p_source_page)
  on conflict (email, purpose, version) do nothing;
  return exists (select 1 from public.academy_contact_permissions
    where email = p_email and purpose = p_purpose and version = '2026-11-v1' and withdrawn_at is null);
end;
$$;
revoke all on function public.record_academy_permission(text,text,text) from public, anon, authenticated;
grant execute on function public.record_academy_permission(text,text,text) to academy_interest_service, service_role;

-- Optional publicity consent and the course registration are one transaction.
-- Original quotes, campaign attribution and invitations keep their historical program key.
create function public.record_academy_interest_with_permission(
  p_program text, p_version text, p_cohort text, p_email text,
  p_full_name text, p_audience text, p_primary_interest text,
  p_marketing_consent boolean, p_source_page text, p_utm jsonb,
  p_starts_at timestamptz, p_ends_before timestamptz, p_founding_offer_id text, p_standard_offer_id text,
  p_founding_tuition_minor integer, p_standard_tuition_minor integer, p_currency text, p_invitation_days integer
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare saved jsonb;
begin
  saved := public.record_academy_interest_offer(p_program,p_version,p_cohort,p_email,p_full_name,
    p_audience,p_primary_interest,p_marketing_consent,p_source_page,p_utm,p_starts_at,p_ends_before,
    p_founding_offer_id,p_standard_offer_id,p_founding_tuition_minor,p_standard_tuition_minor,p_currency,p_invitation_days);
  perform public.record_academy_permission(p_email,'project_followup',p_source_page);
  return saved;
end;
$$;
revoke all on function public.record_academy_interest_with_permission(text,text,text,text,text,text,text,boolean,text,jsonb,timestamptz,timestamptz,text,text,integer,integer,text,integer) from public, anon, authenticated;
grant execute on function public.record_academy_interest_with_permission(text,text,text,text,text,text,text,boolean,text,jsonb,timestamptz,timestamptz,text,text,integer,integer,text,integer) to academy_interest_service, service_role;
