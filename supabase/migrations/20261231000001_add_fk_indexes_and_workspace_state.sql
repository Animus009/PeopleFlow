-- Add covering indexes for foreign keys
create index if not exists idx_employees_shift_id on public.employees(shift_id);
create index if not exists idx_hr_documents_department_id on public.hr_documents(department_id);
create index if not exists idx_hr_documents_employee_id on public.hr_documents(employee_id);
create index if not exists idx_leave_requests_employee_id on public.leave_requests(employee_id);
create index if not exists idx_leave_requests_leave_type_id on public.leave_requests(leave_type_id);
create index if not exists idx_workspaces_created_by on public.workspaces(created_by);

-- Real-time synced workspace state per tenant (RLS isolated per workspace)
create table if not exists public.workspace_state (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.workspace_state enable row level security;

create policy "Members can select workspace_state"
  on public.workspace_state for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "Members can insert workspace_state"
  on public.workspace_state for insert to authenticated
  with check (private.is_workspace_member(workspace_id));

create policy "Members can update workspace_state"
  on public.workspace_state for update to authenticated
  using (private.is_workspace_member(workspace_id))
  with check (private.is_workspace_member(workspace_id));

grant select, insert, update on public.workspace_state to authenticated;
