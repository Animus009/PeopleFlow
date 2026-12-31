-- Add role distinction to platform_admins to support Super Admin & Technical Team
alter table public.platform_admins
  add column if not exists platform_role text not null default 'super_admin'
  check (platform_role in ('super_admin', 'technical_team'));

-- Optional audited support session table (when a company requests Technical Team help)
create table if not exists public.support_access_logs (
  id uuid primary key default gen_random_uuid(),
  ticket_id text not null,
  tenant_name text not null,
  tech_user_id uuid not null references auth.users(id) on delete restrict,
  reason text not null,
  status text not null default 'Active' check (status in ('Active', 'Closed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_support_access_logs_tech_user_id on public.support_access_logs(tech_user_id);
alter table public.support_access_logs enable row level security;

create policy "Platform staff can view support access logs"
  on public.support_access_logs for select to authenticated
  using (private.is_platform_admin());

create policy "Platform staff can log support access"
  on public.support_access_logs for insert to authenticated
  with check (private.is_platform_admin() and tech_user_id = (select auth.uid()));

create policy "Platform staff can close support access"
  on public.support_access_logs for update to authenticated
  using (private.is_platform_admin())
  with check (private.is_platform_admin());

grant select, insert, update on public.support_access_logs to authenticated;

-- Helper to check whether user is super_admin or technical_team
create or replace function private.is_technical_team()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.platform_admins pa
    where pa.user_id = (select auth.uid())
      and pa.platform_role in ('super_admin', 'technical_team')
  );
$$;

revoke execute on function private.is_technical_team() from public, anon;
grant execute on function private.is_technical_team() to authenticated;
