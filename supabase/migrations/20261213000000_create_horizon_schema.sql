begin;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (btrim(display_name) <> ''),
  role text not null default 'client' check (role in ('client', 'admin'))
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  kind text not null check (btrim(kind) <> ''),
  balance numeric(14,2) not null check (balance >= 0 and balance <> 'NaN'::numeric),
  annual_rate numeric(5,2) check (annual_rate >= 0 and annual_rate <> 'NaN'::numeric),
  ends_on date,
  note text,
  unique (owner_id, id)
);

create table public.purchase_scenarios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (btrim(title) <> ''),
  amount numeric(14,2) not null check (amount > 0 and amount <> 'NaN'::numeric),
  requested_on date not null,
  selected_option text not null check (btrim(selected_option) <> ''),
  payment_on date not null,
  projected_free_balance numeric(14,2) not null check (projected_free_balance <> 'NaN'::numeric),
  savings_change numeric(14,2) not null check (savings_change <> 'NaN'::numeric),
  saved_at timestamptz not null default now(),
  unique (owner_id, id)
);

create table public.scenario_accounts (
  scenario_id uuid not null,
  account_id uuid not null,
  owner_id uuid not null,
  amount_used numeric(14,2) not null default 0
    check (amount_used >= 0 and amount_used <> 'NaN'::numeric),
  primary key (scenario_id, account_id),
  -- Both references require the same owner, even outside the app.
  foreign key (owner_id, scenario_id)
    references public.purchase_scenarios (owner_id, id) on delete cascade,
  foreign key (owner_id, account_id)
    references public.accounts (owner_id, id) on delete restrict
);

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.purchase_scenarios enable row level security;
alter table public.scenario_accounts enable row level security;

-- Keep API access closed until the role policies and grants are defined.
revoke all on table
  public.profiles, public.accounts, public.purchase_scenarios, public.scenario_accounts
  from public, anon, authenticated;

commit;
