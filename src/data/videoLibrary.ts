import type { AccentColor } from "@/types";
import type { PlatformRole } from "@/types/rbac";

export interface VideoScene {
  id: string;
  tag: string;
  title: string;
  description: string;
  caption: string;
  narration: string;
  durationSec: number;
  gradient: string;
  highlights: string[];
  stats: Array<{ label: string; value: string }>;
}

export interface VideoCourse {
  id: string;
  title: string;
  shortTitle: string;
  category: "Overview" | "Roles" | "Operations" | "Security";
  durationLabel: string;
  accent: AccentColor;
  routeHref: string;
  routeLabel: string;
  summary: string;
  roles: PlatformRole[];
  requiresHrOps?: boolean;
  scenes: VideoScene[];
}

export const VIDEO_LIBRARY: VideoCourse[] = [
  {
    id: "platform-tour",
    title: "Complete PeopleFlow Overview",
    shortTitle: "Platform Tour",
    category: "Overview",
    durationLabel: "0:36",
    accent: "purple",
    routeHref: "/",
    routeLabel: "Open Dashboard",
    summary: "End-to-end tour of the dashboard, all 9 HRMS modules, analytics charts, and the PeopleFlow Team assistant.",
    roles: ["super_admin", "company_owner", "hr_admin"],
    scenes: [
      {
        id: "pt-1",
        tag: "01 · Welcome",
        title: "One Hub for Global Teams",
        description:
          "PeopleFlow brings employee records, departments, attendance, leave approvals, shifts, holidays, and HR documents together inside a single fast workspace.",
        caption: "Welcome to PeopleFlow — People First. Work Smarter.",
        narration:
          "Welcome to PeopleFlow, your global HR workspace. Everything from employee records and attendance to leave approvals, shifts, holidays, and documents lives in one place.",
        durationSec: 6,
        gradient: "from-violet-600 via-indigo-600 to-blue-600",
        highlights: ["9 integrated modules", "Multi-tenant cloud sync", "Mobile responsive"],
        stats: [
          { label: "Modules", value: "9" },
          { label: "Roles", value: "5" },
          { label: "Cloud RLS", value: "100%" },
        ],
      },
      {
        id: "pt-2",
        tag: "02 · Executive Dashboard",
        title: "Live KPIs & Interactive Charts",
        description:
          "Track Total Employees, Active count, On Leave today, and Attendance Rate alongside 6-month growth, daily stacked attendance, and department distribution.",
        caption: "Spot trends quickly and approve pending leaves straight from your home screen.",
        narration:
          "Your executive dashboard displays live headcount, active employees, daily attendance rate, and pending leaves, backed by three interactive analytics charts.",
        durationSec: 6,
        gradient: "from-blue-600 via-indigo-600 to-cyan-500",
        highlights: ["Employee Growth trend", "Attendance Analytics", "Team Distribution donut"],
        stats: [
          { label: "Growth", value: "+14%" },
          { label: "Attendance", value: "96%" },
          { label: "Charts", value: "3 Live" },
        ],
      },
      {
        id: "pt-3",
        tag: "03 · Employees & Departments",
        title: "Search, Filter & Export Records",
        description:
          "Manage complete employee profiles, filter by department or status, validate forms automatically, inspect history pages, and export CSV spreadsheets.",
        caption: "Click any employee row to open their full attendance and leave history profile.",
        narration:
          "In Employees and Departments, you can search, filter, add validated profiles, organize teams with live headcounts, and export CSV spreadsheets in one click.",
        durationSec: 6,
        gradient: "from-teal-600 via-emerald-600 to-cyan-600",
        highlights: ["Validated forms", "Profile detail pages", "1-click CSV export"],
        stats: [
          { label: "Filters", value: "3 Types" },
          { label: "Export", value: "CSV" },
          { label: "CRUD", value: "Full" },
        ],
      },
      {
        id: "pt-4",
        tag: "04 · Attendance & Leave",
        title: "Effortless Daily Ops & Approvals",
        description:
          "Switch between Daily and Full History attendance logs, customize paid or unpaid leave types, and approve or reject requests with automatic day calculation.",
        caption: "Approving a leave automatically updates employee status and Recent Activity.",
        narration:
          "Track Present, Late, Absent, and On Leave statuses daily or across full history, and handle leave requests with one-click approve and reject buttons.",
        durationSec: 6,
        gradient: "from-rose-600 via-pink-600 to-orange-500",
        highlights: ["Present / Late / Absent tabs", "Auto day count", "Custom leave policies"],
        stats: [
          { label: "Modes", value: "Daily/All" },
          { label: "Approvals", value: "1-Click" },
          { label: "Policies", value: "Custom" },
        ],
      },
      {
        id: "pt-5",
        tag: "05 · Shifts, Holidays & Docs",
        title: "Global Operations Ready",
        description:
          "Coordinate Americas, EMEA, and APAC shifts, filter public and company holidays by country, and store HR handbook and policy records safely.",
        caption: "Manage distributed teams across timezones without spreadsheets.",
        narration:
          "Schedule teams across global timezones, maintain country-specific holiday calendars, and keep HR handbooks, contracts, and policies organized in Documents.",
        durationSec: 6,
        gradient: "from-amber-500 via-orange-500 to-rose-500",
        highlights: ["Multi-timezone shifts", "Global holiday filters", "Document vault"],
        stats: [
          { label: "Shifts", value: "4+" },
          { label: "Countries", value: "Global" },
          { label: "Vault", value: "Private" },
        ],
      },
      {
        id: "pt-6",
        tag: "06 · Auto Mode",
        title: "PeopleFlow Team Assistant",
        description:
          "Stuck anywhere? Open the PeopleFlow Team bubble at the bottom right and type naturally — Auto Mode creates records, approves leaves, and navigates for you.",
        caption: "Toggle Auto ON for instant actions or OFF to confirm every step first.",
        narration:
          "Finally, whenever you need help, open the PeopleFlow Team assistant in the bottom right corner. With Auto Mode on, just type what you need and watch it complete the task.",
        durationSec: 6,
        gradient: "from-indigo-600 via-purple-600 to-fuchsia-600",
        highlights: ["Natural commands", "Auto ON/OFF toggle", "Activity logged"],
        stats: [
          { label: "API Cost", value: "$0" },
          { label: "Speed", value: "Instant" },
          { label: "Mode", value: "Auto" },
        ],
      },
    ],
  },
  {
    id: "super-admin",
    title: "Super Admin Dashboard Guide",
    shortTitle: "Super Admin",
    category: "Roles",
    durationLabel: "0:18",
    accent: "purple",
    routeHref: "/super-admin",
    routeLabel: "Open /super-admin",
    summary: "How platform administrators oversee registered tenants, plans, system health, and support without seeing customer HR data.",
    roles: ["super_admin", "technical_team"],
    scenes: [
      {
        id: "sa-1",
        tag: "01 · Platform Scope",
        title: "Govern the SaaS Platform",
        description:
          "Super Admins monitor registered organizations, active seats, subscription plans, and API/Postgres uptime across the entire platform.",
        caption: "Super Admin handles platform operations — never customer HR records.",
        narration:
          "The Super Admin dashboard gives platform owners a bird's-eye view of tenant registrations, seat adoption, subscription plans, and live system health.",
        durationSec: 6,
        gradient: "from-violet-700 via-purple-700 to-fuchsia-600",
        highlights: ["Tenant registry", "Plan metrics", "Health monitoring"],
        stats: [
          { label: "Uptime", value: "99.98%" },
          { label: "Scope", value: "Platform" },
          { label: "HR Rows", value: "0 Exposed" },
        ],
      },
      {
        id: "sa-2",
        tag: "02 · Privacy Boundary",
        title: "Zero Customer HR Leakage",
        description:
          "Membership in public.platform_admins is strictly separated from workspace tables. Super Admins cannot read employee salaries, documents, or attendance.",
        caption: "Customer trust starts with strict architectural separation.",
        narration:
          "By design, platform admin privileges do not unlock customer HR tables. Employee salaries, national IDs, and private documents stay locked inside each tenant.",
        durationSec: 6,
        gradient: "from-indigo-700 via-violet-700 to-blue-600",
        highlights: ["Separate platform_admins table", "No cross-tenant reads", "Audited actions"],
        stats: [
          { label: "Isolation", value: "Strict" },
          { label: "RLS", value: "18/18" },
          { label: "Audit", value: "Immutable" },
        ],
      },
      {
        id: "sa-3",
        tag: "03 · Support Queue",
        title: "Resolve Tenant Requests Faster",
        description:
          "Track open SSO, onboarding, and configuration tickets alongside the platform security audit stream.",
        caption: "Review prioritized support tickets and security events in one place.",
        narration:
          "Track tenant support inquiries by priority and inspect platform-level security audit entries whenever permissions or configurations change.",
        durationSec: 6,
        gradient: "from-fuchsia-600 via-purple-600 to-indigo-700",
        highlights: ["Priority queue", "Platform audit stream", "Fast search"],
        stats: [
          { label: "Queue", value: "Tracked" },
          { label: "Search", value: "Instant" },
          { label: "Export", value: "Ready" },
        ],
      },
    ],
  },
  {
    id: "company-owner",
    title: "Company Owner Dashboard Guide",
    shortTitle: "Company Owner",
    category: "Roles",
    durationLabel: "0:18",
    accent: "blue",
    routeHref: "/company/dashboard",
    routeLabel: "Open /company/dashboard",
    summary: "Complete organization control: company settings, HR/employee invitations, role grants, and security audit trail.",
    roles: ["company_owner"],
    scenes: [
      {
        id: "co-1",
        tag: "01 · Full Organization",
        title: "Command Your Entire Company",
        description:
          "When you sign up, PeopleFlow automatically creates your private workspace and grants you Company Owner permissions over your organization only.",
        caption: "Every new signup becomes Owner of their own isolated workspace.",
        narration:
          "As Company Owner, you get full control over your organization, including company branding, departments, employees, settings, and user invitations.",
        durationSec: 6,
        gradient: "from-blue-600 via-indigo-600 to-violet-600",
        highlights: ["Auto-provisioned workspace", "Full org analytics", "Settings control"],
        stats: [
          { label: "Scope", value: "Full Org" },
          { label: "HR Ops", value: "Enabled" },
          { label: "Storage", value: "Supabase" },
        ],
      },
      {
        id: "co-2",
        tag: "02 · Invitations & Roles",
        title: "Delegate Safely to HR & Managers",
        description:
          "Invite HR Admins, Managers, and Employees, assign departments and managers, and choose who receives the hr_operations specialist grant.",
        caption: "Revoke pending invitations anytime with full audit logging.",
        narration:
          "Use the invitations panel to onboard HR Admins, Managers, and Employees. You decide who receives HR Operations access and can revoke invites anytime.",
        durationSec: 6,
        gradient: "from-indigo-600 via-blue-600 to-cyan-500",
        highlights: ["Role-based invites", "Revoke anytime", "HR Ops flag"],
        stats: [
          { label: "Expiry", value: "7 Days" },
          { label: "Roles", value: "4 Tenant" },
          { label: "Logged", value: "Yes" },
        ],
      },
      {
        id: "co-3",
        tag: "03 · Audit Trail",
        title: "Track Sensitive Actions",
        description:
          "Every role change, invitation, and restricted compensation view writes to an immutable append-only audit log that cannot be edited or deleted.",
        caption: "Full accountability for owners and compliance reviews.",
        narration:
          "Every permission update, invitation, and sensitive profile access is written to an append-only audit log so you always know who changed what and when.",
        durationSec: 6,
        gradient: "from-sky-600 via-indigo-600 to-purple-600",
        highlights: ["Append-only logs", "Severity tags", "Owner visibility"],
        stats: [
          { label: "Updates", value: "Blocked" },
          { label: "Deletes", value: "Blocked" },
          { label: "Trail", value: "Permanent" },
        ],
      },
    ],
  },
  {
    id: "onboarding-wizard",
    title: "Company Onboarding & Invitations",
    shortTitle: "Onboarding",
    category: "Operations",
    durationLabel: "0:18",
    accent: "teal",
    routeHref: "/onboarding",
    routeLabel: "Open /onboarding",
    summary: "Walk through the 4-step setup wizard: company profile, country & timezone, HR/employee invites, and activation.",
    roles: ["company_owner", "hr_admin"],
    scenes: [
      {
        id: "ob-1",
        tag: "01 · Profile & Region",
        title: "Set Company Identity & Time Zone",
        description:
          "Steps 1 and 2 configure your company name, website, global hubs, primary country, and default attendance timezone.",
        caption: "Regional defaults align holidays and shift cutoffs automatically.",
        narration:
          "Start onboarding by entering your company name, headquarters, primary country, and default timezone so schedules and holidays match your team.",
        durationSec: 6,
        gradient: "from-teal-600 via-emerald-600 to-blue-600",
        highlights: ["Company branding", "Country presets", "Timezone defaults"],
        stats: [
          { label: "Steps", value: "4 Easy" },
          { label: "Time", value: "< 2 min" },
          { label: "Saved", value: "Auto" },
        ],
      },
      {
        id: "ob-2",
        tag: "02 · Invite Your Team",
        title: "Assign Roles & Managers",
        description:
          "Step 3 sends tokenized invitations with 7-day expiry, lets you assign departments and reporting managers, and optionally grants HR Operations access.",
        caption: "Manager assignments enforce team-level visibility in Postgres RLS.",
        narration:
          "Next, invite your HR Admins, Managers, and Employees. You can assign each hire to a department and manager right inside the invite form.",
        durationSec: 6,
        gradient: "from-emerald-600 via-teal-600 to-cyan-600",
        highlights: ["7-day invite expiry", "Manager assignment", "HR Ops checkbox"],
        stats: [
          { label: "Token", value: "Hashed" },
          { label: "Roles", value: "All 4" },
          { label: "Audit", value: "Tracked" },
        ],
      },
      {
        id: "ob-3",
        tag: "03 · Activate",
        title: "Ready for Live Operations",
        description:
          "Step 4 confirms email verification readiness, active RLS tenant isolation, and takes you straight into your Company Owner Dashboard.",
        caption: "Your organization is live and isolated from every other tenant.",
        narration:
          "Once reviewed, your workspace is activated with row-level security isolation in place, ready for email verification and daily HR operations.",
        durationSec: 6,
        gradient: "from-cyan-600 via-blue-600 to-violet-600",
        highlights: ["Email verification ready", "RLS active", "Direct launch"],
        stats: [
          { label: "Status", value: "Active" },
          { label: "Security", value: "Verified" },
          { label: "Access", value: "Instant" },
        ],
      },
    ],
  },
  {
    id: "hr-admin",
    title: "HR Admin Dashboard Guide",
    shortTitle: "HR Admin",
    category: "Roles",
    durationLabel: "0:18",
    accent: "teal",
    routeHref: "/hr/dashboard",
    routeLabel: "Open /hr/dashboard",
    summary: "Run day-to-day workforce operations, attendance analytics, leave queues, documents, and HR reporting.",
    roles: ["company_owner", "hr_admin"],
    scenes: [
      {
        id: "hr-1",
        tag: "01 · Daily HR Pulse",
        title: "Monitor Workforce Health",
        description:
          "HR Admins see company-wide headcount, today's attendance rate, pending leave requests, and document totals on one focused screen.",
        caption: "Built for fast daily triage across growing teams.",
        narration:
          "The HR Admin dashboard highlights workforce size, attendance rate, pending leave approvals, and HR documents so nothing slips through the cracks.",
        durationSec: 6,
        gradient: "from-teal-600 via-emerald-500 to-indigo-600",
        highlights: ["Workforce KPIs", "Stacked attendance chart", "Live leave queue"],
        stats: [
          { label: "Scope", value: "Org HR" },
          { label: "Reports", value: "Export" },
          { label: "Docs", value: "Managed" },
        ],
      },
      {
        id: "hr-2",
        tag: "02 · Core HR Modules",
        title: "Manage People, Time & Policies",
        description:
          "Edit employee records, create departments, log attendance, approve leaves, schedule shifts, and keep handbooks up to date.",
        caption: "All changes sync instantly across dashboards and audit streams.",
        narration:
          "Navigate straight into Employees, Departments, Attendance, Leave, Shifts, Holidays, and Documents with permission-aware sidebar menus.",
        durationSec: 6,
        gradient: "from-emerald-600 via-teal-600 to-blue-600",
        highlights: ["Full employee CRUD", "Leave policy setup", "Shift coverage"],
        stats: [
          { label: "Modules", value: "7 Core" },
          { label: "Sync", value: "Real-time" },
          { label: "CSV", value: "Enabled" },
        ],
      },
      {
        id: "hr-3",
        tag: "03 · Specialist Escalation",
        title: "Unlock HR Operations When Authorized",
        description:
          "Standard HR Admins only enter /operations when granted the explicit hr_operations permission by their Company Owner.",
        caption: "Least-privilege design protects sensitive compensation data.",
        narration:
          "HR Admins can only access sensitive payroll and compliance workflows inside HR Operations once their Company Owner explicitly enables that permission.",
        durationSec: 6,
        gradient: "from-blue-600 via-violet-600 to-fuchsia-600",
        highlights: ["Permission-gated", "Least privilege", "Audited grant"],
        stats: [
          { label: "Gate", value: "hr_ops" },
          { label: "Owner", value: "Approves" },
          { label: "RLS", value: "Enforced" },
        ],
      },
    ],
  },
  {
    id: "hr-operations",
    title: "HR Operations Specialist Guide",
    shortTitle: "HR Operations",
    category: "Operations",
    durationLabel: "0:18",
    accent: "coral",
    routeHref: "/operations",
    routeLabel: "Open /operations",
    summary: "Understand the permission-controlled specialist workspace for compliance, payroll prep, and restricted employee profiles.",
    roles: ["company_owner", "hr_admin"],
    requiresHrOps: true,
    scenes: [
      {
        id: "op-1",
        tag: "01 · Permission Gate",
        title: "Strictly Authorized Specialist Access",
        description:
          "HR Operations is NOT an open tab — it requires the has_hr_operations grant checked both in the UI guard and inside Postgres RLS.",
        caption: "Without hr_operations, users see an Access Restricted screen.",
        narration:
          "HR Operations is a specialist workspace protected by an explicit permission flag. Users without that grant are blocked both in the interface and at the database layer.",
        durationSec: 6,
        gradient: "from-fuchsia-600 via-purple-600 to-rose-500",
        highlights: ["RoleGuard UI check", "private.has_hr_operations()", "Default OFF for HR"],
        stats: [
          { label: "Access", value: "Gated" },
          { label: "RLS", value: "Active" },
          { label: "Logged", value: "Always" },
        ],
      },
      {
        id: "op-2",
        tag: "02 · Restricted Workflows",
        title: "Payroll Prep & Compliance Checklists",
        description:
          "Track right-to-work verification, tax form audits, payroll export locks, and contract archives with clear Restricted tags.",
        caption: "Click any task status pill to move it from Open → In Review → Completed.",
        narration:
          "Manage sensitive operational checklists including payroll locks, tax forms, and onboarding compliance. Every status change is logged automatically.",
        durationSec: 6,
        gradient: "from-purple-600 via-indigo-600 to-blue-600",
        highlights: ["Status advancement", "Restricted indicators", "Owner tracking"],
        stats: [
          { label: "Stages", value: "3 States" },
          { label: "Data", value: "Masked" },
          { label: "Audit", value: "Live" },
        ],
      },
      {
        id: "op-3",
        tag: "03 · Immutable History",
        title: "Full Sensitive-Access Traceability",
        description:
          "Compensation, national ID, and banking fields live in employee_sensitive_profiles so general managers and coworkers can never read them.",
        caption: "Every restricted operation produces an immutable audit record.",
        narration:
          "Because salary, national ID, and banking metadata live in a dedicated restricted table, managers and coworkers can never query them.",
        durationSec: 6,
        gradient: "from-rose-600 via-fuchsia-600 to-violet-600",
        highlights: ["Isolated table", "No manager access", "Immutable trail"],
        stats: [
          { label: "Table", value: "Isolated" },
          { label: "Managers", value: "0 Rows" },
          { label: "Tamper", value: "Blocked" },
        ],
      },
    ],
  },
  {
    id: "manager-guide",
    title: "Manager Dashboard Guide",
    shortTitle: "Manager",
    category: "Roles",
    durationLabel: "0:18",
    accent: "amber",
    routeHref: "/manager/dashboard",
    routeLabel: "Open /manager/dashboard",
    summary: "How managers track assigned direct reports, team attendance, schedules, and approve team leave requests safely.",
    roles: ["company_owner", "hr_admin", "manager"],
    scenes: [
      {
        id: "mg-1",
        tag: "01 · Team Scope Only",
        title: "See Only Your Assigned Team",
        description:
          "Managers only view direct reports linked via manager_user_id — never employees outside their team or restricted salary records.",
        caption: "Focused clarity for team leads without exposing sensitive org data.",
        narration:
          "The Manager dashboard scopes everything strictly to your assigned direct reports, giving you live attendance and shift visibility without exposing sensitive compensation fields.",
        durationSec: 6,
        gradient: "from-amber-500 via-orange-500 to-rose-500",
        highlights: ["Direct report scoping", "No salary access", "Clean shift times"],
        stats: [
          { label: "Scope", value: "Team" },
          { label: "Salary", value: "Blocked" },
          { label: "RLS", value: "Verified" },
        ],
      },
      {
        id: "mg-2",
        tag: "02 · Leave Approvals",
        title: "Approve Team Time Off Fast",
        description:
          "Review incoming requests from your team with dates, days, and reasons — approve or reject in one click with audit logging.",
        caption: "Every decision notifies the timeline and records the reviewer.",
        narration:
          "Approve or reject leave requests submitted by your direct reports right from your dashboard. Every decision updates the audit log immediately.",
        durationSec: 6,
        gradient: "from-orange-500 via-amber-500 to-teal-500",
        highlights: ["1-click decisions", "Audited reviewer", "Instant sync"],
        stats: [
          { label: "Clicks", value: "1" },
          { label: "Scope", value: "Directs" },
          { label: "Status", value: "Live" },
        ],
      },
      {
        id: "mg-3",
        tag: "03 · Personal Access",
        title: "Switch to My Dashboard Anytime",
        description:
          "Managers also have access to Employee Self-Service (/employee/dashboard) for their own leave balance, holidays, and personal documents.",
        caption: "Manage your team and your own HR needs cleanly.",
        narration:
          "Whenever you need your own leave balance, upcoming holidays, or personal documents, open My Dashboard right from your sidebar.",
        durationSec: 6,
        gradient: "from-yellow-500 via-amber-500 to-indigo-600",
        highlights: ["Personal self-service", "Holiday calendar", "My schedule"],
        stats: [
          { label: "Self-View", value: "Included" },
          { label: "Holidays", value: "Visible" },
          { label: "Docs", value: "Private" },
        ],
      },
    ],
  },
  {
    id: "employee-guide",
    title: "Employee Self-Service Guide",
    shortTitle: "Employee",
    category: "Roles",
    durationLabel: "0:18",
    accent: "coral",
    routeHref: "/employee/dashboard",
    routeLabel: "Open /employee/dashboard",
    summary: "Everything employees need: personal profile, leave balances, attendance logs, shifts, holidays, documents, and announcements.",
    roles: ["company_owner", "hr_admin", "manager", "employee"],
    scenes: [
      {
        id: "em-1",
        tag: "01 · Personal Hub",
        title: "Your Own Private HR Space",
        description:
          "Employees see their own job details, assigned shift, reporting manager, leave balance, and recent attendance — never other employees' private records.",
        caption: "Clean, friendly self-service built for every team member.",
        narration:
          "Your Employee dashboard keeps all your personal HR essentials together — profile, shift schedule, leave balance, and recent check-ins — completely private to you.",
        durationSec: 6,
        gradient: "from-rose-500 via-pink-500 to-violet-600",
        highlights: ["Self-only privacy", "Clear shift hours", "Manager info"],
        stats: [
          { label: "Scope", value: "Self" },
          { label: "Balance", value: "Live" },
          { label: "Privacy", value: "Locked" },
        ],
      },
      {
        id: "em-2",
        tag: "02 · Time Off & Attendance",
        title: "Request Leave in Seconds",
        description:
          "Check annual, sick, and personal leave balances, submit a new leave request with automatic day counts, and track Pending or Approved status.",
        caption: "No email threads needed — track every approval live.",
        narration:
          "Check how many annual days remain, submit a time-off request in seconds, and track whether it is pending or approved in real time.",
        durationSec: 6,
        gradient: "from-pink-500 via-rose-500 to-amber-500",
        highlights: ["Auto day counter", "Live request status", "Personal check-ins"],
        stats: [
          { label: "Annual", value: "22d" },
          { label: "Sick", value: "12d" },
          { label: "Personal", value: "6d" },
        ],
      },
      {
        id: "em-3",
        tag: "03 · Announcements & Holidays",
        title: "Stay Informed Everywhere",
        description:
          "Read company-wide announcements, policy updates, upcoming public holidays, and download your personal or handbook documents anytime.",
        caption: "Always know what's coming up across your company.",
        narration:
          "Catch the latest leadership announcements, browse upcoming regional holidays, and access handbooks or personal certificates whenever you need them.",
        durationSec: 6,
        gradient: "from-violet-600 via-fuchsia-500 to-rose-500",
        highlights: ["Company news feed", "Upcoming holidays", "Document downloads"],
        stats: [
          { label: "News", value: "Updated" },
          { label: "Holidays", value: "Regional" },
          { label: "Access", value: "24/7" },
        ],
      },
    ],
  },
  {
    id: "team-assistant",
    title: "PeopleFlow Team Auto-Mode Guide",
    shortTitle: "Auto Mode",
    category: "Overview",
    durationLabel: "0:12",
    accent: "purple",
    routeHref: "/",
    routeLabel: "Try Assistant",
    summary: "How to type natural commands and let the built-in PeopleFlow Team assistant execute tasks automatically.",
    roles: ["super_admin", "company_owner", "hr_admin", "manager", "employee"],
    scenes: [
      {
        id: "ta-1",
        tag: "01 · Instant Commands",
        title: "Just Type What You Need",
        description:
          "Click the floating PeopleFlow Team button in the bottom-right corner on any page to add employees, approve leaves, create departments, or jump between routes.",
        caption: "Example: \"Add employee Alex Rivera as Designer in Engineering\"",
        narration:
          "Open the PeopleFlow Team button in the bottom right corner and type plain English commands to add employees, approve leaves, or jump straight to any page.",
        durationSec: 6,
        gradient: "from-violet-600 via-indigo-600 to-fuchsia-600",
        highlights: ["Works on every route", "Plain English commands", "Zero API fees"],
        stats: [
          { label: "Cost", value: "$0" },
          { label: "Actions", value: "Real" },
          { label: "Logged", value: "Yes" },
        ],
      },
      {
        id: "ta-2",
        tag: "02 · Safe Control",
        title: "Auto ON vs. Auto OFF",
        description:
          "With Auto ON, actions execute immediately and log \"PeopleFlow Team\" in Recent Activity. Switch Auto OFF to preview and confirm before any change runs.",
        caption: "You stay in full control of every automated action.",
        narration:
          "Toggle Auto Mode on for instant execution, or turn it off to preview and confirm each action before it changes your workspace.",
        durationSec: 6,
        gradient: "from-indigo-600 via-blue-600 to-teal-500",
        highlights: ["Preview mode available", "Reset confirmation guard", "Activity badge"],
        stats: [
          { label: "Auto ON", value: "Instant" },
          { label: "Auto OFF", value: "Confirm" },
          { label: "History", value: "Tracked" },
        ],
      },
    ],
  },
  {
    id: "security-rls",
    title: "Multi-Tenant Security & RLS Guide",
    shortTitle: "Security & RLS",
    category: "Security",
    durationLabel: "0:18",
    accent: "emerald",
    routeHref: "/settings",
    routeLabel: "Open Settings",
    summary: "How PeopleFlow isolates 70+ companies with Postgres Row-Level Security, immutable workspace_id triggers, and zero cross-tenant leaks.",
    roles: ["super_admin", "technical_team", "company_owner"],
    scenes: [
      {
        id: "sr-1",
        tag: "01 · Tenant Isolation",
        title: "Every Company Is Locked to Its ID",
        description:
          "All 18 public tables enforce Supabase Row-Level Security. Database triggers throw an error if anyone attempts to change workspace_id across tenants.",
        caption: "Verified in live Postgres testing: Company A sees 0 rows from Company B.",
        narration:
          "Every company record carries an immutable workspace ID protected by Postgres Row-Level Security. Cross-tenant reads and updates are blocked directly in the database.",
        durationSec: 6,
        gradient: "from-emerald-600 via-teal-600 to-blue-600",
        highlights: ["18/18 tables RLS enabled", "Immutable workspace_id trigger", "0 advisor warnings"],
        stats: [
          { label: "RLS", value: "18/18" },
          { label: "Leaks", value: "0" },
          { label: "Advisors", value: "Clean" },
        ],
      },
      {
        id: "sr-2",
        tag: "02 · Role Protection",
        title: "Server-Verified Auth Every Request",
        description:
          "Next.js 16 proxy.ts validates JWT claims via supabase.auth.getClaims() on every request before rendering any protected dashboard route.",
        caption: "No service role key is ever exposed to the browser.",
        narration:
          "On every request, the server verifies signed authentication claims before rendering any protected dashboard, and secret service role keys never reach the browser.",
        durationSec: 6,
        gradient: "from-teal-600 via-cyan-600 to-indigo-600",
        highlights: ["getClaims() verification", "No service key in client", "Private storage bucket"],
        stats: [
          { label: "Auth", value: "SSR" },
          { label: "Bucket", value: "Private" },
          { label: "Secrets", value: "Protected" },
        ],
      },
      {
        id: "sr-3",
        tag: "03 · Scale Ready",
        title: "Built for Dozens of Companies Free",
        description:
          "Live stress testing created 70 isolated companies across 1,050 rows in 198ms using just 62.5 KB of compressed workspace storage.",
        caption: "Fast, lightweight Postgres schema built to grow with you.",
        narration:
          "Stress testing with seventy isolated companies completed in under two hundred milliseconds using roughly sixty-two kilobytes of compressed workspace storage.",
        durationSec: 6,
        gradient: "from-blue-600 via-indigo-600 to-violet-600",
        highlights: ["70 companies in 198ms", "~915 bytes/company JSONB", "Indexed foreign keys"],
        stats: [
          { label: "70 Orgs", value: "198ms" },
          { label: "Avg Size", value: "915 B" },
          { label: "Free Cap", value: "500 MB" },
        ],
      },
    ],
  },
];
