-- PeopleFlow Multi-Tenant HRMS Schema (Supabase / Postgres 15+)
-- Apply this migration in your Supabase SQL Editor or via Supabase CLI.

create extension if not exists pgcrypto;

-- Keep internal security-definer helpers outside the exposed public schema
create schema if not exists private;

-- 1. Workspaces (Companies / Tenants)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tagline text not null default 'People First. Work Smarter.',
  support_email text,
  website text,
  headquarters text,
  default_timezone text not null default 'UTC',
  work_week_start text not null default 'Monday' check (work_week_start in ('Monday', 'Sunday')),
  date_format text not null default 'MMM DD, YYYY' check (date_format in ('MMM DD, YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY')),
  working_hours_per_day numeric(4, 1) not null default 8,
  email_notifications boolean not null default true,
  leave_alert_notifications boolean not null default true,
  attendance_alerts boolean not null default true,
  birthday_reminders boolean not null default true,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Workspace Memberships (Source of truth for authorization)
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'hr', 'member')),
  full_name text not null default '',
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists idx_workspace_members_user_id on public.workspace_members(user_id);
create index if not exists idx_workspace_members_workspace_id on public.workspace_members(workspace_id);

-- Security-definer membership helper in private schema (never exposed to PostgREST)
create or replace function private.is_workspace_member(target_workspace_id uuid)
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
  );
$$;

create or replace function private.is_workspace_admin(target_workspace_id uuid)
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
      and wm.role in ('owner', 'admin', 'hr')
  );
$$;

-- 3. Departments
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  code text not null,
  description text not null default '',
  lead_name text not null,
  location text not null,
  accent text not null default 'purple' check (accent in ('purple', 'blue', 'teal', 'coral', 'amber', 'emerald')),
  created_at timestamptz not null default now(),
  unique (workspace_id, code)
);

create index if not exists idx_departments_workspace_id on public.departments(workspace_id);

-- 4. Shifts
create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  code text not null,
  start_time text not null,
  end_time text not null,
  timezone text not null default 'UTC',
  work_days text[] not null default array['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  break_minutes integer not null default 60,
  grace_minutes integer not null default 15,
  accent text not null default 'blue' check (accent in ('purple', 'blue', 'teal', 'coral', 'amber', 'emerald')),
  description text not null default ''
);

create index if not exists idx_shifts_workspace_id on public.shifts(workspace_id);

-- 5. Employees
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  employee_code text not null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  job_title text not null,
  department_id uuid references public.departments(id) on delete set null,
  shift_id uuid references public.shifts(id) on delete set null,
  employment_type text not null default 'Full-time' check (employment_type in ('Full-time', 'Part-time', 'Contract', 'Intern')),
  joining_date date not null,
  date_of_birth date,
  country text not null,
  work_location text not null,
  status text not null default 'Active' check (status in ('Active', 'On Leave', 'Probation', 'Terminated')),
  avatar_color text not null default 'from-violet-500 to-purple-600',
  manager text,
  bio text,
  created_at timestamptz not null default now(),
  unique (workspace_id, employee_code),
  unique (workspace_id, email)
);

create index if not exists idx_employees_workspace_id on public.employees(workspace_id);
create index if not exists idx_employees_department_id on public.employees(department_id);
create index if not exists idx_employees_status on public.employees(workspace_id, status);

-- 6. Attendance Records
create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  work_date date not null,
  check_in text,
  check_out text,
  status text not null check (status in ('Present', 'Absent', 'Late', 'On Leave', 'Half Day')),
  work_mode text not null default 'Office' check (work_mode in ('Office', 'Remote', 'Hybrid')),
  hours_worked numeric(4, 1) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_attendance_workspace_date on public.attendance_records(workspace_id, work_date desc);
create index if not exists idx_attendance_employee_id on public.attendance_records(employee_id);

-- 7. Leave Types & Requests
create table if not exists public.leave_types (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  code text not null,
  days_per_year integer not null default 20,
  paid boolean not null default true,
  accent text not null default 'blue' check (accent in ('purple', 'blue', 'teal', 'coral', 'amber', 'emerald')),
  description text not null default ''
);

create index if not exists idx_leave_types_workspace_id on public.leave_types(workspace_id);

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  leave_type_id uuid not null references public.leave_types(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  days integer not null default 1,
  reason text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  applied_on date not null default current_date,
  reviewed_by text,
  review_note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_leave_requests_workspace_id on public.leave_requests(workspace_id);
create index if not exists idx_leave_requests_status on public.leave_requests(workspace_id, status);

-- 8. Holidays
create table if not exists public.holidays (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  holiday_date date not null,
  country text not null default 'Global',
  type text not null default 'Public' check (type in ('Public', 'Company', 'Optional')),
  description text not null default ''
);

create index if not exists idx_holidays_workspace_date on public.holidays(workspace_id, holiday_date);

-- 9. Documents
create table if not exists public.hr_documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  category text not null check (category in ('Policy', 'Contract', 'Handbook', 'Tax Form', 'Onboarding', 'Certificate')),
  file_name text not null,
  file_size text not null default '0 KB',
  mime_type text not null default 'application/octet-stream',
  storage_path text,
  uploaded_by text not null,
  uploaded_at date not null default current_date,
  employee_id uuid references public.employees(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  description text not null default '',
  visibility text not null default 'Company-wide' check (visibility in ('Company-wide', 'HR Only', 'Department', 'Employee'))
);

create index if not exists idx_hr_documents_workspace_id on public.hr_documents(workspace_id);

-- 10. Activity Log
create table if not exists public.activity_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  type text not null,
  action text not null,
  actor text not null,
  target text not null,
  accent text not null default 'purple',
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_items_workspace_created on public.activity_items(workspace_id, created_at desc);

-- ============================================================
-- Enable RLS on every table & create least-privilege policies
-- ============================================================

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.departments enable row level security;
alter table public.shifts enable row level security;
alter table public.employees enable row level security;
alter table public.attendance_records enable row level security;
alter table public.leave_types enable row level security;
alter table public.leave_requests enable row level security;
alter table public.holidays enable row level security;
alter table public.hr_documents enable row level security;
alter table public.activity_items enable row level security;

-- Workspaces
create policy "Members or creators can view their workspaces"
  on public.workspaces for select to authenticated
  using (private.is_workspace_member(id) or created_by = (select auth.uid()));

create policy "Authenticated users can create workspaces"
  on public.workspaces for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "Admins can update their workspaces"
  on public.workspaces for update to authenticated
  using (private.is_workspace_admin(id))
  with check (private.is_workspace_admin(id));

-- Workspace Members
create policy "Members can view coworkers in their workspace"
  on public.workspace_members for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "Workspace creators or admins can add members"
  on public.workspace_members for insert to authenticated
  with check (
    (
      user_id = (select auth.uid())
      and exists (
        select 1 from public.workspaces w
        where w.id = workspace_id
          and w.created_by = (select auth.uid())
      )
    )
    or private.is_workspace_admin(workspace_id)
  );

create policy "Admins can update memberships"
  on public.workspace_members for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

-- Tenant-scoped macro policies for HRMS tables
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
    'activity_items'
  ])
  loop
    execute format('
      create policy "Members can select %1$s"
        on public.%1$I for select to authenticated
        using (private.is_workspace_member(workspace_id));

      create policy "Members can insert %1$s"
        on public.%1$I for insert to authenticated
        with check (private.is_workspace_member(workspace_id));

      create policy "Members can update %1$s"
        on public.%1$I for update to authenticated
        using (private.is_workspace_member(workspace_id))
        with check (private.is_workspace_member(workspace_id));

      create policy "Admins can delete %1$s"
        on public.%1$I for delete to authenticated
        using (private.is_workspace_admin(workspace_id));
    ', tbl);
  end loop;
end $$;

-- Explicit API grants for authenticated role (RLS governs row access)
grant usage on schema public to authenticated;
grant usage on schema private to authenticated;
revoke execute on function private.is_workspace_member(uuid) from public, anon;
revoke execute on function private.is_workspace_admin(uuid) from public, anon;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.is_workspace_admin(uuid) to authenticated;
grant select, insert, update, delete on
  public.workspaces,
  public.workspace_members,
  public.departments,
  public.shifts,
  public.employees,
  public.attendance_records,
  public.leave_types,
  public.leave_requests,
  public.holidays,
  public.hr_documents,
  public.activity_items
to authenticated;
