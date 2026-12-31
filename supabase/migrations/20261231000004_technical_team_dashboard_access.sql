-- Separate Technical Team access: read-only visibility across company workspaces
-- so the Technical Team can inspect dashboards and pinpoint issues reported by companies.

create or replace function private.is_only_technical_team()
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
      and pa.platform_role = 'technical_team'
  );
$$;

revoke execute on function private.is_only_technical_team() from public, anon;
grant execute on function private.is_only_technical_team() to authenticated;

drop policy if exists "Technical team can view all workspaces" on public.workspaces;
create policy "Technical team can view all workspaces"
  on public.workspaces for select to authenticated
  using (private.is_only_technical_team());

drop policy if exists "Technical team can view all workspace states" on public.workspace_state;
create policy "Technical team can view all workspace states"
  on public.workspace_state for select to authenticated
  using (private.is_only_technical_team());

-- Track exact dashboard area, priority, summary, and optional workspace link on support logs
alter table public.support_access_logs
  add column if not exists dashboard_area text not null default 'overview',
  add column if not exists priority text not null default 'Medium'
    check (priority in ('Low', 'Medium', 'High', 'Urgent')),
  add column if not exists issue_summary text not null default '',
  add column if not exists workspace_id uuid references public.workspaces(id) on delete set null;

create index if not exists idx_support_access_logs_workspace_id
  on public.support_access_logs(workspace_id);
