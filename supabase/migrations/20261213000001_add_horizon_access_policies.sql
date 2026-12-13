begin;

-- Supabase Auth assigns authenticated to both app roles.
-- SQL grants limit operations and columns. RLS checks the role and row owner.
grant select on table public.profiles, public.accounts,
  public.purchase_scenarios, public.scenario_accounts to authenticated;
grant insert, delete on table public.purchase_scenarios,
  public.scenario_accounts to authenticated;
grant update (annual_rate, ends_on, note) on public.accounts to authenticated;
grant update (title, amount, requested_on, selected_option, payment_on,
  projected_free_balance, savings_change, saved_at)
  on public.purchase_scenarios to authenticated;
grant update (amount_used) on public.scenario_accounts to authenticated;

create policy profile_read_self
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy client_read_own_accounts
  on public.accounts for select to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'client')
  );

create policy admin_read_demo_accounts
  on public.accounts for select to authenticated
  using (
    exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'admin')
  );

create policy admin_update_demo_accounts
  on public.accounts for update to authenticated
  using (
    exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'admin')
  )
  with check (
    exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'admin')
  );

create policy client_manage_own_scenarios
  on public.purchase_scenarios for all to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'client')
  )
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'client')
  );

create policy client_manage_own_scenario_accounts
  on public.scenario_accounts for all to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'client')
  )
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles
      where id = (select auth.uid()) and role = 'client')
  );

commit;
