-- PeopleFlow RBAC, Tenant-Isolation Locks, Sensitive Profiles, Invitations & Immutable Audit Logs
-- Safe extension of existing schema (does not drop or overwrite existing data).

-- 1. Extend workspace_members with specialist permission flag & manager link
alter table public.workspace_members
  add column if not exists has_hr_operations boolean not null default false,
  add column if not exists is_active boolean not null default true;

-- Ensure role constraint supports all tenant roles cleanly
alter table public.workspace_members
  drop constraint if exists workspace_members_role_check;
alter table public.workspace_members
  add constraint workspace_members_role_check
  check (role in ('owner', 'company_owner', 'admin', 'hr', 'hr_admin', 'manager', 'member', 'employee'));

-- 2. Extend employees with user_id (self) and manager_user_id (team scope)
alter table public.employees
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists manager_user_id uuid references auth.users(id) on delete set null;

create index if not exists idx_employees_user_id on public.employees(user_id);
create index if not exists idx_employees_manager_user_id on public.employees(manager_user_id);

-- 3. Platform Admins (Strictly separated from customer HR records)
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  granted_at timestamptz not null default now()
);

alter table public.platform_admins enable row level security;

create or replace function private.is_platform_admin()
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
  );
$$;

revoke execute on function private.is_platform_admin() from public, anon;
grant execute on function private.is_platform_admin() to authenticated;

create policy "Platform admins can view their own record"
  on public.platform_admins for select to authenticated
  using (user_id = (select auth.uid()));

-- 4. Role & Resource Helper Functions (private schema, never exposed to PostgREST)
create or replace function private.has_hr_operations(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = (select auth.uid())
      and wm.is_active = true
      and (
        wm.role in ('owner', 'company_owner')
        or (wm.role in ('admin', 'hr', 'hr_admin') and wm.has_hr_operations = true)
      )
  );
$$;

create or replace function private.is_manager_of_employee(target_workspace_id uuid, target_employee_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.employees e
    where e.id = target_employee_id
      and e.workspace_id = target_workspace_id
      and e.manager_user_id = (select auth.uid())
  );
$$;

revoke execute on function private.has_hr_operations(uuid) from public, anon;
revoke execute on function private.is_manager_of_employee(uuid, uuid) from public, anon;
grant execute on function private.has_hr_operations(uuid) to authenticated;
grant execute on function private.is_manager_of_employee(uuid, uuid) to authenticated;

-- 5. Centralized Role Permissions Table
create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  role_name text not null,
  resource_key text not null,
  scope text not null check (scope in ('organization', 'team', 'self', 'none')),
  can_view boolean not null default false,
  can_create boolean not null default false,
  can_edit boolean not null default false,
  can_delete boolean not null default false,
  can_approve boolean not null default false,
  can_export boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (workspace_id, role_name, resource_key)
);

create index if not exists idx_role_permissions_workspace_id on public.role_permissions(workspace_id);
alter table public.role_permissions enable row level security;

create policy "Members can view workspace role permissions"
  on public.role_permissions for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "Admins can insert role permissions"
  on public.role_permissions for insert to authenticated
  with check (private.is_workspace_admin(workspace_id));

create policy "Admins can update role permissions"
  on public.role_permissions for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

-- 6. Prevent Tenant-ID Hijacking (Immutable workspace_id trigger)
create or replace function private.prevent_workspace_id_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.workspace_id is distinct from old.workspace_id then
    raise exception 'Changing workspace_id (organization_id) is forbidden';
  end if;
  return new;
end;
$$;

do $$
declare
  tbl text;
begin
  for tbl in select unnest(array[
    'departments',
    'shifts',
    'employees',
    'attendance_records',
    'leave_types',
    'leave_requests',
    'holidays',
    'hr_documents',
    'activity_items',
    'workspace_members',
    'workspace_state',
    'role_permissions'
  ])
  loop
    execute format('drop trigger if exists trg_lock_workspace_id_%1$s on public.%1$I;', tbl);
    execute format('
      create trigger trg_lock_workspace_id_%1$s
        before update on public.%1$I
        for each row execute function private.prevent_workspace_id_change();
    ', tbl);
  end loop;
end $$;

-- 7. Restricted Sensitive Employee Profiles (Salary, National ID, Banking)
create table if not exists public.employee_sensitive_profiles (
  employee_id uuid primary key references public.employees(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  salary_currency text not null default 'USD',
  base_salary numeric(14, 2),
  national_id_masked text,
  bank_account_masked text,
  tax_identifier_masked text,
  updated_at timestamptz not null default now()
);

create index if not exists idx_sensitive_profiles_workspace_id on public.employee_sensitive_profiles(workspace_id);
alter table public.employee_sensitive_profiles enable row level security;

create trigger trg_lock_workspace_id_sensitive_profiles
  before update on public.employee_sensitive_profiles
  for each row execute function private.prevent_workspace_id_change();

-- Only authorized HR/Owners OR the employee themselves may read their sensitive record
create policy "HR admins or record owner can select sensitive profiles"
  on public.employee_sensitive_profiles for select to authenticated
  using (
    private.has_hr_operations(workspace_id)
    or exists (
      select 1 from public.employees e
      where e.id = employee_id
        and e.workspace_id = employee_sensitive_profiles.workspace_id
        and e.user_id = (select auth.uid())
    )
  );

create policy "HR operations admins can insert sensitive profiles"
  on public.employee_sensitive_profiles for insert to authenticated
  with check (private.has_hr_operations(workspace_id));

create policy "HR operations admins can update sensitive profiles"
  on public.employee_sensitive_profiles for update to authenticated
  using (private.has_hr_operations(workspace_id))
  with check (private.has_hr_operations(workspace_id));

-- 8. Company Onboarding Invitations
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('company_owner', 'hr_admin', 'manager', 'employee')),
  department_id uuid references public.departments(id) on delete set null,
  manager_user_id uuid references auth.users(id) on delete set null,
  has_hr_operations boolean not null default false,
  token_hash text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'Expired', 'Revoked')),
  invited_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

create index if not exists idx_invitations_workspace_id on public.invitations(workspace_id);
create index if not exists idx_invitations_department_id on public.invitations(department_id);
create index if not exists idx_invitations_manager_user_id on public.invitations(manager_user_id);
create index if not exists idx_invitations_invited_by on public.invitations(invited_by);
alter table public.invitations enable row level security;

create trigger trg_lock_workspace_id_invitations
  before update on public.invitations
  for each row execute function private.prevent_workspace_id_change();

create policy "Admins can view workspace invitations"
  on public.invitations for select to authenticated
  using (private.is_workspace_admin(workspace_id));

create policy "Admins can create workspace invitations"
  on public.invitations for insert to authenticated
  with check (private.is_workspace_admin(workspace_id) and invited_by = (select auth.uid()));

create policy "Admins can update workspace invitations"
  on public.invitations for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

-- 9. Company Announcements (for Employee Dashboard)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null default 'Company' check (category in ('Company', 'Policy', 'Event', 'Holiday')),
  author_name text not null,
  accent text not null default 'purple' check (accent in ('purple', 'blue', 'teal', 'coral', 'amber', 'emerald')),
  published_at timestamptz not null default now()
);

create index if not exists idx_announcements_workspace_id on public.announcements(workspace_id);
alter table public.announcements enable row level security;

create trigger trg_lock_workspace_id_announcements
  before update on public.announcements
  for each row execute function private.prevent_workspace_id_change();

create policy "Members can view workspace announcements"
  on public.announcements for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "Admins can insert workspace announcements"
  on public.announcements for insert to authenticated
  with check (private.is_workspace_admin(workspace_id));

create policy "Admins can update workspace announcements"
  on public.announcements for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

-- 10. Immutable Append-Only Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_role text not null,
  action text not null,
  resource_key text not null,
  target_label text not null,
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_workspace_created on public.audit_logs(workspace_id, created_at desc);
create index if not exists idx_audit_logs_actor_user_id on public.audit_logs(actor_user_id);
alter table public.audit_logs enable row level security;

-- Read restricted to workspace admins (or platform admins for platform-level events where workspace_id is null)
create policy "Admins can view workspace audit logs"
  on public.audit_logs for select to authenticated
  using (
    (workspace_id is not null and private.is_workspace_admin(workspace_id))
    or (workspace_id is null and private.is_platform_admin())
  );

-- Append-only: authenticated users can only insert audit entries scoped to their own identity
create policy "Authenticated users can append audit logs"
  on public.audit_logs for insert to authenticated
  with check (
    actor_user_id = (select auth.uid())
    and (
      (workspace_id is not null and private.is_workspace_member(workspace_id))
      or (workspace_id is null and private.is_platform_admin())
    )
  );

-- Explicitly grant table privileges (no UPDATE/DELETE on audit_logs to guarantee immutability)
grant select on public.platform_admins to authenticated;
grant select, insert, update on public.role_permissions to authenticated;
grant select, insert, update on public.employee_sensitive_profiles to authenticated;
grant select, insert, update on public.invitations to authenticated;
grant select, insert, update on public.announcements to authenticated;
grant select, insert on public.audit_logs to authenticated;

-- 11. Tighten sensitive document storage bucket (private by default)
insert into storage.buckets (id, name, public)
values ('hr-documents', 'hr-documents', false)
on conflict (id) do nothing;
