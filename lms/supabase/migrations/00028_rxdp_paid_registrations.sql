-- One payment record per completed Checkout Session. Interest/consent data is separate.
create table public.rxdp_paid_registrations (
  stripe_session_id text primary key,
  stripe_payment_link text not null,
  cohort text not null default '2027-02',
  email text not null,
  full_name text,
  audience text not null check (audience in ('professional','student')),
  amount_paid_minor integer not null check (amount_paid_minor > 0),
  currency text not null check (currency = 'usd'),
  registered_at timestamptz not null default now(),
  confirmation_sent_at timestamptz
);
alter table public.rxdp_paid_registrations enable row level security;
revoke all on public.rxdp_paid_registrations from public, anon, authenticated;
grant select, insert, update (confirmation_sent_at) on public.rxdp_paid_registrations to service_role;
