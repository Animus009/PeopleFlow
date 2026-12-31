# PeopleFlow

**People First. Work Smarter.**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Animus009/PeopleFlow)

PeopleFlow is a free, open global HRMS SaaS platform built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Lucide React**, **Recharts**, and optional **Supabase** (Postgres + Auth + Row-Level Security).

Anyone can use it right out of the box with zero setup — or connect Supabase to enable multi-user accounts and cloud Postgres storage.

## Features

- **Login-First Experience** (`/login`, `/signup`) — Split-screen glassmorphic auth showcase powered by Supabase Auth (`@supabase/ssr` + Next.js 16 `proxy.ts` using `getClaims()`).
- **Dashboard** (`/`) — Executive welcome hero banner, KPI stat cards with gradient accents, Employee Growth area chart, Attendance Analytics stacked bar chart, Team Distribution donut chart, pending leave approvals, recent activity timeline, and upcoming birthdays.
- **Employees** (`/employees`, `/employees/[id]`) — Searchable, filterable workforce directory, validated Add/Edit modal, CSV export, profile detail view with attendance/leave history, and delete confirmation.
- **Departments** (`/departments`) — Create, edit, and delete departments with live employee counts and member avatar stacks.
- **Attendance** (`/attendance`) — Overview KPIs, Daily & Full History views, Present/Late/Absent/On Leave filters, and CRUD logging.
- **Leave Management** (`/leave`) — Leave requests with instant Approve/Reject actions, automatic day calculation, and customizable leave policies.
- **Shifts** (`/shifts`) — Regional shift schedules, working days/grace period rules, and quick employee shift reassignment.
- **Holidays** (`/holidays`) — Global public, company, and optional holidays with country/type filters.
- **Documents** (`/documents`) — HR document vault with category filtering, metadata preview, summary download, and delete.
- **Settings** (`/settings`) — Organization profile, notification preferences, JSON backup export, and demo data reset.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
Visit [http://localhost:3000/login](http://localhost:3000/login) to preview the login screen immediately.

> **Out-of-the-box Preview Mode:** If Supabase environment variables are not set yet, the app runs seamlessly with realistic demo data saved locally in your browser's `localStorage`.

## Connecting Supabase (Real Auth + Postgres Database)

1. Create a project in [Supabase](https://supabase.com/dashboard).
2. Run the migration SQL in [`supabase/migrations/20261231000000_peopleflow_schema.sql`](./supabase/migrations/20261231000000_peopleflow_schema.sql) inside the Supabase SQL Editor.
3. Copy `.env.example` to `.env.local` and fill in:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. In Supabase **Authentication → URL Configuration**, add your local and Vercel URLs to **Redirect URLs**:
   - `http://localhost:3000/auth/confirm`
   - `https://YOUR_APP.vercel.app/auth/confirm`
5. Once configured, `src/proxy.ts` automatically redirects unauthenticated visitors to **`/login`** first!

## Deploying with GitHub + Vercel

1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: PeopleFlow HRMS platform"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/peopleflow.git
   git push -u origin main
   ```
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in **Project Settings → Environment Variables**.
4. Click **Deploy**.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
