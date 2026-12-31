import type { Employee } from "@/types";
import type {
  DashboardAreaOption,
  PermissionAction,
  PermissionScope,
  PlatformRole,
  ResourceKey,
  RoleDefinition,
  RolePermissionMatrix,
} from "@/types/rbac";

export const DASHBOARD_AREA_OPTIONS: DashboardAreaOption[] = [
  { value: "overview", label: "Overview Dashboard", href: "/", group: "Dashboards" },
  { value: "company_dashboard", label: "Company Owner Dashboard", href: "/company/dashboard", group: "Dashboards" },
  { value: "hr_dashboard", label: "HR Admin Dashboard", href: "/hr/dashboard", group: "Dashboards" },
  { value: "operations", label: "HR Operations Workspace", href: "/operations", group: "Dashboards" },
  { value: "manager_dashboard", label: "Manager Dashboard", href: "/manager/dashboard", group: "Dashboards" },
  { value: "employee_dashboard", label: "Employee Dashboard", href: "/employee/dashboard", group: "Dashboards" },
  { value: "onboarding", label: "Onboarding Wizard", href: "/onboarding", group: "Dashboards" },
  { value: "employees", label: "Employees", href: "/employees", group: "Workforce" },
  { value: "departments", label: "Departments", href: "/departments", group: "Workforce" },
  { value: "attendance", label: "Attendance", href: "/attendance", group: "Workforce" },
  { value: "leave", label: "Leave Management", href: "/leave", group: "Workforce" },
  { value: "shifts", label: "Shifts", href: "/shifts", group: "Workforce" },
  { value: "holidays", label: "Holidays", href: "/holidays", group: "Workforce" },
  { value: "documents", label: "Documents", href: "/documents", group: "Workforce" },
  { value: "settings", label: "Settings", href: "/settings", group: "Workforce" },
];

export function getDashboardAreaLabel(value?: string): string {
  if (!value) return "Overview Dashboard";
  return DASHBOARD_AREA_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function getDashboardAreaByPath(pathname: string): DashboardAreaOption {
  const match = DASHBOARD_AREA_OPTIONS.find(
    (o) => o.href !== "/" && (pathname === o.href || pathname.startsWith(`${o.href}/`))
  );
  return match ?? DASHBOARD_AREA_OPTIONS[0];
}

export const ALL_ROLES: PlatformRole[] = [
  "super_admin",
  "technical_team",
  "company_owner",
  "hr_admin",
  "manager",
  "employee",
];

export const ROLE_DEFINITIONS: Record<PlatformRole, RoleDefinition> = {
  super_admin: {
    id: "super_admin",
    label: "Super Admin",
    shortLabel: "Super Admin",
    description:
      "Platform-level governance: tenant registrations, plans, usage, system health, and support — isolated from customer HR data.",
    homeRoute: "/super-admin",
    accent: "purple",
    badgeGradient: "from-violet-600 to-fuchsia-600",
    defaultHrOperations: false,
    demoUserName: "Aniket Mukherjee",
    demoUserEmail: "aniketmukherjee988@gmail.com",
  },
  technical_team: {
    id: "technical_team",
    label: "Technical Team",
    shortLabel: "Tech Team",
    description:
      "Access all dashboards across companies to diagnose issues, pinpoint affected modules, and resolve support tickets.",
    homeRoute: "/technical-team",
    accent: "teal",
    badgeGradient: "from-cyan-600 to-teal-600",
    defaultHrOperations: true,
    demoUserName: "PeopleFlow Technical Team",
    demoUserEmail: "myworldmyway199@gmail.com",
  },
  company_owner: {
    id: "company_owner",
    label: "Company Owner",
    shortLabel: "Owner",
    description:
      "Full administration of their own organization, company onboarding, user invitations, role assignments, and audit trail.",
    homeRoute: "/company/dashboard",
    accent: "blue",
    badgeGradient: "from-blue-600 to-indigo-600",
    defaultHrOperations: true,
    demoUserName: "Maya Chen",
    demoUserEmail: "owner@peopleflow.demo",
  },
  hr_admin: {
    id: "hr_admin",
    label: "HR Admin",
    shortLabel: "HR Admin",
    description:
      "Workforce records, departments, attendance, leave, onboarding, documents, holidays, and HR reports per assigned permissions.",
    homeRoute: "/hr/dashboard",
    accent: "teal",
    badgeGradient: "from-teal-600 to-emerald-600",
    defaultHrOperations: true,
    demoUserName: "Priya Nair",
    demoUserEmail: "hr.admin@peopleflow.demo",
  },
  manager: {
    id: "manager",
    label: "Manager",
    shortLabel: "Manager",
    description:
      "Scoped strictly to assigned direct reports: team attendance, leave approvals, schedules, and authorized team information.",
    homeRoute: "/manager/dashboard",
    accent: "amber",
    badgeGradient: "from-amber-500 to-orange-500",
    defaultHrOperations: false,
    demoUserName: "Aarav Mehta",
    demoUserEmail: "aarav.mehta@peopleflow.demo",
  },
  employee: {
    id: "employee",
    label: "Employee",
    shortLabel: "Employee",
    description:
      "Self-service access strictly to personal profile, attendance, leave requests & balances, schedules, holidays, documents, and announcements.",
    homeRoute: "/employee/dashboard",
    accent: "coral",
    badgeGradient: "from-rose-500 to-pink-600",
    defaultHrOperations: false,
    demoUserName: "Amara Okafor",
    demoUserEmail: "amara.okafor@peopleflow.demo",
  },
};

const NONE = { scope: "none" as PermissionScope, actions: [] as PermissionAction[] };

export const PERMISSION_MATRIX: Record<PlatformRole, RolePermissionMatrix> = {
  // Platform admin is intentionally isolated from customer HR records!
  super_admin: {
    platform_tenants: { scope: "platform", actions: ["view", "create", "edit", "delete", "approve", "export"] },
    platform_billing: { scope: "platform", actions: ["view", "create", "edit", "export"] },
    platform_health: { scope: "platform", actions: ["view", "export"] },
    platform_support: { scope: "platform", actions: ["view", "create", "edit", "approve"] },
    company_settings: NONE,
    invitations: NONE,
    permissions: { scope: "platform", actions: ["view", "edit"] },
    audit_logs: { scope: "platform", actions: ["view", "export"] },
    employees: NONE,
    sensitive_profiles: NONE,
    departments: NONE,
    attendance: NONE,
    leave: NONE,
    shifts: NONE,
    holidays: NONE,
    documents: NONE,
    hr_operations: NONE,
    hr_reports: NONE,
    announcements: NONE,
  },
  // Technical Team (under Super Admin): full platform support, health & audited troubleshooting
  technical_team: {
    platform_tenants: { scope: "platform", actions: ["view", "edit", "approve", "export"] },
    platform_billing: { scope: "platform", actions: ["view"] },
    platform_health: { scope: "platform", actions: ["view", "edit", "export"] },
    platform_support: { scope: "platform", actions: ["view", "create", "edit", "approve", "export"] },
    company_settings: { scope: "platform", actions: ["view", "edit"] },
    invitations: { scope: "platform", actions: ["view", "create", "edit"] },
    permissions: { scope: "platform", actions: ["view", "edit"] },
    audit_logs: { scope: "platform", actions: ["view", "export"] },
    employees: { scope: "platform", actions: ["view", "edit"] },
    sensitive_profiles: NONE, // Masked/restricted unless explicitly requested via audited session
    departments: { scope: "platform", actions: ["view", "edit"] },
    attendance: { scope: "platform", actions: ["view", "edit"] },
    leave: { scope: "platform", actions: ["view", "edit"] },
    shifts: { scope: "platform", actions: ["view", "edit"] },
    holidays: { scope: "platform", actions: ["view", "edit"] },
    documents: { scope: "platform", actions: ["view"] },
    hr_operations: { scope: "platform", actions: ["view"] },
    hr_reports: { scope: "platform", actions: ["view", "export"] },
    announcements: { scope: "platform", actions: ["view", "create"] },
  },
  company_owner: {
    platform_tenants: NONE,
    platform_billing: NONE,
    platform_health: NONE,
    platform_support: { scope: "organization", actions: ["view", "create"] },
    company_settings: { scope: "organization", actions: ["view", "edit"] },
    invitations: { scope: "organization", actions: ["view", "create", "edit", "delete"] },
    permissions: { scope: "organization", actions: ["view", "edit", "approve"] },
    audit_logs: { scope: "organization", actions: ["view", "export"] },
    employees: { scope: "organization", actions: ["view", "create", "edit", "delete", "export"] },
    sensitive_profiles: { scope: "organization", actions: ["view", "edit", "export"] },
    departments: { scope: "organization", actions: ["view", "create", "edit", "delete"] },
    attendance: { scope: "organization", actions: ["view", "create", "edit", "delete", "approve", "export"] },
    leave: { scope: "organization", actions: ["view", "create", "edit", "delete", "approve", "export"] },
    shifts: { scope: "organization", actions: ["view", "create", "edit", "delete"] },
    holidays: { scope: "organization", actions: ["view", "create", "edit", "delete"] },
    documents: { scope: "organization", actions: ["view", "create", "edit", "delete", "export"] },
    hr_operations: { scope: "organization", actions: ["view", "create", "edit", "approve", "export"] },
    hr_reports: { scope: "organization", actions: ["view", "export"] },
    announcements: { scope: "organization", actions: ["view", "create", "edit", "delete"] },
  },
  hr_admin: {
    platform_tenants: NONE,
    platform_billing: NONE,
    platform_health: NONE,
    platform_support: { scope: "organization", actions: ["view", "create"] },
    company_settings: { scope: "organization", actions: ["view"] },
    invitations: { scope: "organization", actions: ["view", "create"] },
    permissions: { scope: "organization", actions: ["view"] },
    audit_logs: { scope: "organization", actions: ["view"] },
    employees: { scope: "organization", actions: ["view", "create", "edit", "delete", "export"] },
    sensitive_profiles: { scope: "organization", actions: ["view", "edit"] },
    departments: { scope: "organization", actions: ["view", "create", "edit"] },
    attendance: { scope: "organization", actions: ["view", "create", "edit", "approve", "export"] },
    leave: { scope: "organization", actions: ["view", "create", "edit", "approve", "export"] },
    shifts: { scope: "organization", actions: ["view", "create", "edit"] },
    holidays: { scope: "organization", actions: ["view", "create", "edit", "delete"] },
    documents: { scope: "organization", actions: ["view", "create", "edit", "delete", "export"] },
    hr_operations: { scope: "organization", actions: ["view", "create", "edit", "approve"] },
    hr_reports: { scope: "organization", actions: ["view", "export"] },
    announcements: { scope: "organization", actions: ["view", "create", "edit"] },
  },
  manager: {
    platform_tenants: NONE,
    platform_billing: NONE,
    platform_health: NONE,
    platform_support: NONE,
    company_settings: NONE,
    invitations: NONE,
    permissions: NONE,
    audit_logs: NONE,
    employees: { scope: "team", actions: ["view", "export"] },
    sensitive_profiles: NONE, // Restricted from salary, ID, banking
    departments: { scope: "organization", actions: ["view"] },
    attendance: { scope: "team", actions: ["view", "approve", "export"] },
    leave: { scope: "team", actions: ["view", "create", "approve"] },
    shifts: { scope: "team", actions: ["view", "edit"] },
    holidays: { scope: "organization", actions: ["view"] },
    documents: { scope: "team", actions: ["view"] },
    hr_operations: NONE,
    hr_reports: { scope: "team", actions: ["view"] },
    announcements: { scope: "organization", actions: ["view"] },
  },
  employee: {
    platform_tenants: NONE,
    platform_billing: NONE,
    platform_health: NONE,
    platform_support: NONE,
    company_settings: NONE,
    invitations: NONE,
    permissions: NONE,
    audit_logs: NONE,
    employees: { scope: "self", actions: ["view", "edit"] },
    sensitive_profiles: { scope: "self", actions: ["view"] },
    departments: { scope: "organization", actions: ["view"] },
    attendance: { scope: "self", actions: ["view", "create"] },
    leave: { scope: "self", actions: ["view", "create"] },
    shifts: { scope: "self", actions: ["view"] },
    holidays: { scope: "organization", actions: ["view"] },
    documents: { scope: "self", actions: ["view"] },
    hr_operations: NONE,
    hr_reports: NONE,
    announcements: { scope: "organization", actions: ["view"] },
  },
};

export function hasPermission(
  role: PlatformRole,
  resource: ResourceKey,
  action: PermissionAction,
  hasHrOperations = false
): boolean {
  // HR Operations specialist workspace is permission-gated (never granted automatically to non-HR unless explicitly authorized)
  if (resource === "hr_operations") {
    if (!hasHrOperations) return false;
    const base = PERMISSION_MATRIX[role].hr_operations;
    if (base.scope !== "none") return base.actions.includes(action);
    return role === "hr_admin" || role === "company_owner" ? true : action === "view";
  }

  const rule = PERMISSION_MATRIX[role][resource];
  return rule.scope !== "none" && rule.actions.includes(action);
}

export function getPermissionScope(role: PlatformRole, resource: ResourceKey): PermissionScope {
  return PERMISSION_MATRIX[role][resource].scope;
}

export interface RouteAccessRule {
  pathPrefix: string;
  label: string;
  allowedRoles: PlatformRole[];
  requiresHrOperations?: boolean;
  requiredResource?: ResourceKey;
  requiredAction?: PermissionAction;
}

export const ROUTE_ACCESS_RULES: RouteAccessRule[] = [
  {
    pathPrefix: "/super-admin",
    label: "Super Admin Dashboard",
    allowedRoles: ["super_admin", "technical_team"],
    requiredResource: "platform_tenants",
    requiredAction: "view",
  },
  {
    pathPrefix: "/technical-team",
    label: "Technical Team Console",
    allowedRoles: ["super_admin", "technical_team"],
    requiredResource: "platform_support",
    requiredAction: "view",
  },
  {
    pathPrefix: "/company/dashboard",
    label: "Company Owner Dashboard",
    allowedRoles: ["company_owner", "technical_team"],
    requiredResource: "company_settings",
    requiredAction: "view",
  },
  {
    pathPrefix: "/onboarding",
    label: "Company Onboarding",
    allowedRoles: ["company_owner", "hr_admin", "technical_team"],
    requiredResource: "invitations",
    requiredAction: "create",
  },
  {
    pathPrefix: "/hr/dashboard",
    label: "HR Admin Dashboard",
    allowedRoles: ["company_owner", "hr_admin", "technical_team"],
    requiredResource: "hr_reports",
    requiredAction: "view",
  },
  {
    pathPrefix: "/operations",
    label: "HR Operations Workspace",
    allowedRoles: ["company_owner", "hr_admin", "technical_team"],
    requiresHrOperations: true,
    requiredResource: "hr_operations",
    requiredAction: "view",
  },
  {
    pathPrefix: "/manager/dashboard",
    label: "Manager Dashboard",
    allowedRoles: ["company_owner", "hr_admin", "manager", "technical_team"],
    requiredResource: "attendance",
    requiredAction: "approve",
  },
  {
    pathPrefix: "/employee/dashboard",
    label: "Employee Dashboard",
    allowedRoles: ["company_owner", "hr_admin", "manager", "employee", "technical_team"],
  },
];

export function canAccessRoute(
  role: PlatformRole,
  pathname: string,
  hasHrOperations: boolean
): { allowed: boolean; rule?: RouteAccessRule; reason?: string } {
  const rule = ROUTE_ACCESS_RULES.find(
    (r) => pathname === r.pathPrefix || pathname.startsWith(`${r.pathPrefix}/`)
  );
  if (!rule) return { allowed: true };

  if (!rule.allowedRoles.includes(role)) {
    return {
      allowed: false,
      rule,
      reason: `This workspace requires ${rule.allowedRoles
        .map((r) => ROLE_DEFINITIONS[r].label)
        .join(" or ")} access.`,
    };
  }

  if (rule.requiresHrOperations && !hasHrOperations) {
    return {
      allowed: false,
      rule,
      reason:
        "HR Operations is a permission-controlled specialist workspace. Enable the hr_operations permission to access it.",
    };
  }

  return { allowed: true, rule };
}

export function getRoleHomeRoute(role: PlatformRole): string {
  return ROLE_DEFINITIONS[role].homeRoute;
}

/**
 * Helper to preview team/self record scoping in UI.
 * Real data isolation is enforced server-side via Supabase Postgres RLS.
 */
export function scopeEmployeesForRole(
  employees: Employee[],
  role: PlatformRole,
  currentDemoName: string,
  currentDemoEmail: string
): Employee[] {
  if (role === "super_admin") return []; // Platform admin does not browse customer HR data
  if (role === "company_owner" || role === "hr_admin" || role === "technical_team") return employees;
  if (role === "manager") {
    const firstName = currentDemoName.split(/\s+/)[0].toLowerCase();
    return employees.filter(
      (e) =>
        (e.manager && e.manager.toLowerCase().includes(firstName)) ||
        e.email.toLowerCase() === currentDemoEmail.toLowerCase()
    );
  }
  return employees.filter((e) => e.email.toLowerCase() === currentDemoEmail.toLowerCase());
}

export interface NavItemConfig {
  label: string;
  href: string;
  iconKey:
    | "shield"
    | "building"
    | "dashboard"
    | "users"
    | "departments"
    | "attendance"
    | "leave"
    | "shifts"
    | "holidays"
    | "documents"
    | "operations"
    | "manager"
    | "employee"
    | "onboarding"
    | "guide"
    | "settings";
  color: string;
  rail: string;
  badgeKey?: "pendingLeaves" | "openOps" | "pendingInvites";
}

export interface NavGroupConfig {
  label: string;
  items: NavItemConfig[];
}

export function getNavForRole(role: PlatformRole, hasHrOperations: boolean): NavGroupConfig[] {
  if (role === "technical_team") {
    return [
      {
        label: "Technical Support",
        items: [
          { label: "Technical Team", href: "/technical-team", iconKey: "operations", color: "text-cyan-600 bg-cyan-100/90", rail: "bg-cyan-600" },
          { label: "Super Admin", href: "/super-admin", iconKey: "shield", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600" },
        ],
      },
      {
        label: "All Dashboards",
        items: [
          { label: "Overview Dashboard", href: "/", iconKey: "dashboard", color: "text-indigo-600 bg-indigo-100/90", rail: "bg-indigo-600" },
          { label: "Company Dashboard", href: "/company/dashboard", iconKey: "building", color: "text-blue-600 bg-blue-100/90", rail: "bg-blue-600" },
          { label: "HR Dashboard", href: "/hr/dashboard", iconKey: "dashboard", color: "text-teal-600 bg-teal-100/90", rail: "bg-teal-600" },
          { label: "HR Operations", href: "/operations", iconKey: "operations", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600", badgeKey: "openOps" },
          { label: "Manager Dashboard", href: "/manager/dashboard", iconKey: "manager", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
          { label: "Employee Dashboard", href: "/employee/dashboard", iconKey: "employee", color: "text-rose-600 bg-rose-100/90", rail: "bg-rose-600" },
          { label: "Onboarding Wizard", href: "/onboarding", iconKey: "onboarding", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600" },
        ],
      },
      {
        label: "Company Modules",
        items: [
          { label: "Employees", href: "/employees", iconKey: "users", color: "text-blue-600 bg-blue-100/90", rail: "bg-blue-600" },
          { label: "Departments", href: "/departments", iconKey: "departments", color: "text-teal-600 bg-teal-100/90", rail: "bg-teal-600" },
          { label: "Attendance", href: "/attendance", iconKey: "attendance", color: "text-emerald-600 bg-emerald-100/90", rail: "bg-emerald-600" },
          { label: "Leave Management", href: "/leave", iconKey: "leave", color: "text-rose-600 bg-rose-100/90", rail: "bg-rose-600", badgeKey: "pendingLeaves" },
          { label: "Shifts", href: "/shifts", iconKey: "shifts", color: "text-indigo-600 bg-indigo-100/90", rail: "bg-indigo-600" },
          { label: "Holidays", href: "/holidays", iconKey: "holidays", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
          { label: "Documents", href: "/documents", iconKey: "documents", color: "text-sky-600 bg-sky-100/90", rail: "bg-sky-600" },
          { label: "Settings", href: "/settings", iconKey: "settings", color: "text-slate-700 bg-slate-200/80", rail: "bg-slate-600" },
        ],
      },
      {
        label: "Resources",
        items: [
          { label: "Guide & FAQ", href: "/guide", iconKey: "guide", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600" },
        ],
      },
    ];
  }

  if (role === "super_admin") {
    return [
      {
        label: "Platform Governance",
        items: [
          { label: "Super Admin", href: "/super-admin", iconKey: "shield", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600" },
          { label: "Technical Team", href: "/technical-team", iconKey: "operations", color: "text-cyan-600 bg-cyan-100/90", rail: "bg-cyan-600" },
        ],
      },
      {
        label: "Resources",
        items: [
          { label: "Guide & FAQ", href: "/guide", iconKey: "guide", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600" },
        ],
      },
    ];
  }

  if (role === "company_owner") {
    const groups: NavGroupConfig[] = [
      {
        label: "Executive",
        items: [
          { label: "Company Dashboard", href: "/company/dashboard", iconKey: "building", color: "text-blue-600 bg-blue-100/90", rail: "bg-blue-600" },
          { label: "Onboarding Wizard", href: "/onboarding", iconKey: "onboarding", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600", badgeKey: "pendingInvites" },
          { label: "HR Dashboard", href: "/hr/dashboard", iconKey: "dashboard", color: "text-teal-600 bg-teal-100/90", rail: "bg-teal-600" },
          ...(hasHrOperations
            ? [{ label: "HR Operations", href: "/operations", iconKey: "operations" as const, color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600", badgeKey: "openOps" as const }]
            : []),
        ],
      },
      {
        label: "Platform Support",
        items: [
          { label: "Super Admin", href: "/super-admin", iconKey: "shield", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600" },
          { label: "Technical Team", href: "/technical-team", iconKey: "operations", color: "text-cyan-600 bg-cyan-100/90", rail: "bg-cyan-600" },
        ],
      },
      {
        label: "Workforce",
        items: [
          { label: "Employees", href: "/employees", iconKey: "users", color: "text-blue-600 bg-blue-100/90", rail: "bg-blue-600" },
          { label: "Departments", href: "/departments", iconKey: "departments", color: "text-teal-600 bg-teal-100/90", rail: "bg-teal-600" },
          { label: "Attendance", href: "/attendance", iconKey: "attendance", color: "text-emerald-600 bg-emerald-100/90", rail: "bg-emerald-600" },
          { label: "Leave Management", href: "/leave", iconKey: "leave", color: "text-rose-600 bg-rose-100/90", rail: "bg-rose-600", badgeKey: "pendingLeaves" },
          { label: "Shifts", href: "/shifts", iconKey: "shifts", color: "text-indigo-600 bg-indigo-100/90", rail: "bg-indigo-600" },
          { label: "Holidays", href: "/holidays", iconKey: "holidays", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
          { label: "Documents", href: "/documents", iconKey: "documents", color: "text-sky-600 bg-sky-100/90", rail: "bg-sky-600" },
        ],
      },
      {
        label: "System",
        items: [
          { label: "Guide & FAQ", href: "/guide", iconKey: "guide", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600" },
          { label: "Settings", href: "/settings", iconKey: "settings", color: "text-slate-700 bg-slate-200/80", rail: "bg-slate-600" },
        ],
      },
    ];
    return groups;
  }

  if (role === "hr_admin") {
    return [
      {
        label: "HR Control",
        items: [
          { label: "HR Dashboard", href: "/hr/dashboard", iconKey: "dashboard", color: "text-teal-600 bg-teal-100/90", rail: "bg-teal-600" },
          ...(hasHrOperations
            ? [{ label: "HR Operations", href: "/operations", iconKey: "operations" as const, color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600", badgeKey: "openOps" as const }]
            : []),
          { label: "Onboarding Wizard", href: "/onboarding", iconKey: "onboarding", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600" },
        ],
      },
      {
        label: "People & Time",
        items: [
          { label: "Employees", href: "/employees", iconKey: "users", color: "text-blue-600 bg-blue-100/90", rail: "bg-blue-600" },
          { label: "Departments", href: "/departments", iconKey: "departments", color: "text-teal-600 bg-teal-100/90", rail: "bg-teal-600" },
          { label: "Attendance", href: "/attendance", iconKey: "attendance", color: "text-emerald-600 bg-emerald-100/90", rail: "bg-emerald-600" },
          { label: "Leave Management", href: "/leave", iconKey: "leave", color: "text-rose-600 bg-rose-100/90", rail: "bg-rose-600", badgeKey: "pendingLeaves" },
          { label: "Shifts", href: "/shifts", iconKey: "shifts", color: "text-indigo-600 bg-indigo-100/90", rail: "bg-indigo-600" },
          { label: "Holidays", href: "/holidays", iconKey: "holidays", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
          { label: "Documents", href: "/documents", iconKey: "documents", color: "text-sky-600 bg-sky-100/90", rail: "bg-sky-600" },
        ],
      },
      {
        label: "Resources",
        items: [
          { label: "Guide & FAQ", href: "/guide", iconKey: "guide", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600" },
        ],
      },
    ];
  }

  if (role === "manager") {
    return [
      {
        label: "Team Management",
        items: [
          { label: "Manager Dashboard", href: "/manager/dashboard", iconKey: "manager", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
          { label: "Team Attendance", href: "/attendance", iconKey: "attendance", color: "text-emerald-600 bg-emerald-100/90", rail: "bg-emerald-600" },
          { label: "Leave Approvals", href: "/leave", iconKey: "leave", color: "text-rose-600 bg-rose-100/90", rail: "bg-rose-600", badgeKey: "pendingLeaves" },
          { label: "Team Schedules", href: "/shifts", iconKey: "shifts", color: "text-indigo-600 bg-indigo-100/90", rail: "bg-indigo-600" },
        ],
      },
      {
        label: "Personal & Company",
        items: [
          { label: "My Dashboard", href: "/employee/dashboard", iconKey: "employee", color: "text-violet-600 bg-violet-100/90", rail: "bg-violet-600" },
          { label: "Holidays", href: "/holidays", iconKey: "holidays", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
          { label: "Guide & FAQ", href: "/guide", iconKey: "guide", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600" },
        ],
      },
    ];
  }

  // employee
  return [
    {
      label: "Self-Service",
      items: [
        { label: "My Dashboard", href: "/employee/dashboard", iconKey: "employee", color: "text-rose-600 bg-rose-100/90", rail: "bg-rose-600" },
        { label: "My Attendance", href: "/attendance", iconKey: "attendance", color: "text-emerald-600 bg-emerald-100/90", rail: "bg-emerald-600" },
        { label: "Leave Requests", href: "/leave", iconKey: "leave", color: "text-blue-600 bg-blue-100/90", rail: "bg-blue-600" },
        { label: "My Schedule", href: "/shifts", iconKey: "shifts", color: "text-indigo-600 bg-indigo-100/90", rail: "bg-indigo-600" },
        { label: "Holidays", href: "/holidays", iconKey: "holidays", color: "text-amber-600 bg-amber-100/90", rail: "bg-amber-500" },
        { label: "My Documents", href: "/documents", iconKey: "documents", color: "text-sky-600 bg-sky-100/90", rail: "bg-sky-600" },
      ],
    },
    {
      label: "Help",
      items: [
        { label: "Guide & FAQ", href: "/guide", iconKey: "guide", color: "text-fuchsia-600 bg-fuchsia-100/90", rail: "bg-fuchsia-600" },
      ],
    },
  ];
}
