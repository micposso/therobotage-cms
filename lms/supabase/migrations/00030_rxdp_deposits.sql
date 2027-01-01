-- One payment record per completed Checkout Session. Interest/consent data is separate.
create table public.rxdp_deposits (
  stripe_session_id text primary key,
  stripe_payment_link text not null,
  cohort text not null default '2027-02',
  email text not null,
  full_name text,
  amount_paid_minor integer not null check (amount_paid_minor >= 5000),
  currency text not null check (currency = 'usd'),
  deposited_at timestamptz not null default now(),
  confirmation_sent_at timestamptz
);
alter table public.rxdp_deposits enable row level security;
revoke all on public.rxdp_deposits from public, anon, authenticated;
grant select, insert, update (confirmation_sent_at) on public.rxdp_deposits to service_role;
