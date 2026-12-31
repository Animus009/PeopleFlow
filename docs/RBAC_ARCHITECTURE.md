# PeopleFlow — RBAC, Multi-Tenant Security & Dashboard Architecture

This document describes PeopleFlow's 5-role SaaS architecture, the permission-controlled **HR Operations** specialist workspace, Supabase Row-Level Security (RLS) guarantees, and how to test every role.

## Security Model (Defense in Depth)

- **UI guards (`RoleGuard.tsx`, `Sidebar.tsx`, `RoleSwitcher.tsx`) are UX helpers only.** Demo role switching does **not** provide production security.
- **Real authorization is enforced on the server and inside Postgres via Supabase RLS:**
  - Every tenant-owned record carries `workspace_id` (`organization_id`).
  - Database trigger `private.prevent_workspace_id_change()` blocks updating `workspace_id` on every tenant-owned table so users can never reassign rows across organizations.
  - All `SECURITY DEFINER` helpers live in the non-exposed **`private`** schema (`is_workspace_member`, `is_workspace_admin`, `is_platform_admin`, `has_hr_operations`, `is_manager_of_employee`) with `set search_path = ''`, explicit `(select auth.uid())`, and `EXECUTE` revoked from `public` / `anon`.
  - **Platform Admin Separation:** `public.platform_admins` is strictly isolated from customer HR tables (`employees`, `attendance_records`, `leave_requests`, `hr_documents`, `employee_sensitive_profiles`).
  - **Sensitive Profiles Isolation:** Salary, national ID, tax ID, and bank account metadata live exclusively in `public.employee_sensitive_profiles`, accessible only to `has_hr_operations()` or the employee reading their own row (`user_id = (select auth.uid())`). Managers and coworkers receive 0 rows.
  - **Immutable Audit Trail:** `public.audit_logs` grants `SELECT` and `INSERT` only (no `UPDATE` or `DELETE` grants/policies).
  - **Protected Document Storage:** Supabase Storage bucket `hr-documents` is created as `public = false` (private by default).
  - **No Service Role Key in Browser:** Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are exposed client-side.

## Role Definitions & Dashboard Routes

| Role | Home Route | Data Scope | Specialist HR Ops? |
| --- | --- | --- | --- |
| **Super Admin** (`super_admin`) | `/super-admin` | Platform metadata, billing, health, support (zero customer HR rows) | No |
| **Company Owner** (`company_owner`) | `/company/dashboard` | Full organization, onboarding, invitations, permissions, audit trail | Yes (default ON) |
| **HR Admin** (`hr_admin`) | `/hr/dashboard` | Workforce records, departments, attendance, leave, holidays, documents, reports | Controlled via `has_hr_operations` |
| **Manager** (`manager`) | `/manager/dashboard` | Assigned direct reports (`manager_user_id`), team attendance/approvals/schedules | No |
| **Employee** (`employee`) | `/employee/dashboard` | Self-service profile, personal attendance, leave balance/requests, docs, announcements | No |
| **HR Operations** *(permission)* | `/operations` | Payroll prep, compliance, onboarding checklists & restricted records | Requires `has_hr_operations = true` |

## Resource Permission Matrix

Actions: `view`, `create`, `edit`, `delete`, `approve`, `export`.  
Source of truth: [`src/lib/rbac.ts`](../src/lib/rbac.ts) (frontend matrix) & [`supabase/migrations/20261231000002_rbac_and_audit_architecture.sql`](../supabase/migrations/20261231000002_rbac_and_audit_architecture.sql) (Postgres enforcement).

| Resource | Super Admin | Company Owner | HR Admin | Manager | Employee |
| --- | --- | --- | --- | --- | --- |
| `platform_tenants` / `billing` / `health` | Platform (All) | None | None | None | None |
| `company_settings` | None | Org (V/E) | Org (V) | None | None |
| `invitations` | None | Org (V/C/E/D) | Org (V/C) | None | None |
| `permissions` | Platform (V/E) | Org (V/E/A) | Org (V) | None | None |
| `audit_logs` | Platform (V/X) | Org (V/X) | Org (V) | None | None |
| `employees` | None | Org (V/C/E/D/X) | Org (V/C/E/D/X) | **Team** (V/X) | **Self** (V/E) |
| `sensitive_profiles` | None | Org (V/E/X) | Org (V/E) | **None** | **Self** (V) |
| `attendance` | None | Org (All) | Org (V/C/E/A/X) | **Team** (V/A/X) | **Self** (V/C) |
| `leave` | None | Org (All) | Org (V/C/E/A/X) | **Team** (V/C/A) | **Self** (V/C) |
| `shifts` | None | Org (V/C/E/D) | Org (V/C/E) | **Team** (V/E) | **Self** (V) |
| `documents` | None | Org (V/C/E/D/X) | Org (V/C/E/D/X) | Team (V) | **Self** (V) |
| `hr_operations` | None | Org *(if granted)* | Org *(if granted)* | None | None |
| `announcements` | None | Org (V/C/E/D) | Org (V/C/E) | Org (V) | Org (V) |

*(Legend: `V`=view, `C`=create, `E`=edit, `D`=delete, `A`=approve, `X`=export)*

## Company Onboarding Flow (`/onboarding`)

1. **Company Profile Setup** (name, website, headquarters)
2. **Country & Time Zone** (primary region, default timezone)
3. **HR & Employee Invitations** (email, role, department, manager assignment, optional `hr_operations` grant)
4. **Account Activation** (tokenized invitations with 7-day expiry ready for email verification via `/auth/confirm`)

## How to Test All 5 Roles & HR Operations

1. Sign in (or enter the workspace from `/login`).
2. Use the **`Demo Role Preview`** dropdown at the bottom of the left sidebar:
   - **Super Admin** → lands on `/super-admin`. Try visiting `/company/dashboard` or `/operations` to verify the `Access Restricted` guard.
   - **Company Owner** → lands on `/company/dashboard`. Click **Onboarding & Invites** (`/onboarding`) to invite a user, revoke an invite, and watch the **Audit Log** update live.
   - **HR Admin** → lands on `/hr/dashboard`. Toggle **`HR Operations Access`** **OFF** in the sidebar, visit `/operations`, and confirm it blocks access. Toggle it **ON** to unlock `/operations`.
   - **Manager** → lands on `/manager/dashboard`. Verify only assigned direct reports (`Aarav Mehta`'s team) and their leave requests appear. Try visiting `/super-admin` or `/company/dashboard` to verify restriction.
   - **Employee** → lands on `/employee/dashboard`. Verify self-service profile, leave balance, personal attendance, upcoming holidays, and company announcements. Try visiting `/hr/dashboard` or `/operations` to verify restriction.

> **Important:** To enforce these policies across real multi-user accounts on Vercel, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in Vercel Project Settings → Environment Variables and redeploy.
