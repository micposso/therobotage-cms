-- Apply before deploying the RXDP form. No historical consent is inferred.
alter table public.academy_interest_registrations
  add column community_consent boolean not null default false,
  add column project_contact_consent boolean not null default false,
  add column optional_permissions_recorded_at timestamptz,
  add column optional_permissions_version text;

create function public.record_academy_interest_rxdp(
  p_program text, p_version text, p_cohort text, p_email text,
  p_full_name text, p_audience text, p_primary_interest text,
  p_marketing_consent boolean, p_source_page text, p_utm jsonb,
  p_starts_at timestamptz, p_ends_before timestamptz, p_founding_offer_id text, p_standard_offer_id text,
  p_founding_tuition_minor integer, p_standard_tuition_minor integer, p_currency text, p_invitation_days integer,
  p_community_consent boolean, p_project_contact_consent boolean
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare saved jsonb;
begin
  saved := public.record_academy_interest_offer(
    p_program, p_version, p_cohort, p_email, p_full_name, p_audience, p_primary_interest,
    p_marketing_consent, p_source_page, p_utm, p_starts_at, p_ends_before,
    p_founding_offer_id, p_standard_offer_id, p_founding_tuition_minor,
    p_standard_tuition_minor, p_currency, p_invitation_days
  );
  -- The original function holds the registration advisory lock until this transaction ends.
  update public.academy_interest_registrations set
    community_consent = coalesce(p_community_consent, false),
    project_contact_consent = coalesce(p_project_contact_consent, false),
    optional_permissions_recorded_at = pg_catalog.clock_timestamp(),
    optional_permissions_version = 'rxdp-optional-v1'
  where program = p_program and version = p_version and cohort = p_cohort and email = p_email;
  return saved;
end;
$$;
revoke all on function public.record_academy_interest_rxdp(
  text, text, text, text, text, text, text, boolean, text, jsonb,
  timestamptz, timestamptz, text, text, integer, integer, text, integer, boolean, boolean
) from public, anon, authenticated;
grant execute on function public.record_academy_interest_rxdp(
  text, text, text, text, text, text, text, boolean, text, jsonb,
  timestamptz, timestamptz, text, text, integer, integer, text, integer, boolean, boolean
) to academy_interest_service, service_role;
