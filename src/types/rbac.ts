import type { AccentColor } from "./index";

export type PlatformRole =
  | "super_admin"
  | "technical_team"
  | "company_owner"
  | "hr_admin"
  | "manager"
  | "employee";

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "approve"
  | "export";

export type PermissionScope = "platform" | "organization" | "team" | "self" | "none";

export type ResourceKey =
  | "platform_tenants"
  | "platform_billing"
  | "platform_health"
  | "platform_support"
  | "company_settings"
  | "invitations"
  | "permissions"
  | "audit_logs"
  | "employees"
  | "sensitive_profiles"
  | "departments"
  | "attendance"
  | "leave"
  | "shifts"
  | "holidays"
  | "documents"
  | "hr_operations"
  | "hr_reports"
  | "announcements";

export interface ResourcePermission {
  scope: PermissionScope;
  actions: PermissionAction[];
}

export type RolePermissionMatrix = Record<ResourceKey, ResourcePermission>;

export interface RoleDefinition {
  id: PlatformRole;
  label: string;
  shortLabel: string;
  description: string;
  homeRoute: string;
  accent: AccentColor;
  badgeGradient: string;
  defaultHrOperations: boolean;
  demoUserName: string;
  demoUserEmail: string;
}

export interface PlatformTenantSummary {
  id: string;
  name: string;
  slug: string;
  plan: "Starter" | "Growth" | "Enterprise";
  status: "Active" | "Trial" | "Pending Verification" | "Suspended";
  region: string;
  seatCount: number;
  activeUsers30d: number;
  mrrUsd: number;
  createdAt: string;
  isLive?: boolean;
}

export interface PlatformSupportTicket {
  id: string;
  tenantName: string;
  subject: string;
  dashboardArea?: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
  workspaceId?: string | null;
  dbId?: string;
}

export interface InspectedCompany {
  id: string;
  name: string;
  isLive: boolean;
}

export interface DashboardAreaOption {
  value: string;
  label: string;
  href: string;
  group: "Dashboards" | "Workforce";
}

export interface InvitationRecord {
  id: string;
  email: string;
  fullName: string;
  role: Exclude<PlatformRole, "super_admin" | "technical_team">;
  departmentName: string;
  managerName?: string;
  hrOperationsAccess: boolean;
  status: "Pending" | "Accepted" | "Expired" | "Revoked";
  invitedBy: string;
  sentAt: string;
  expiresAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: PlatformRole;
  action: string;
  resource: ResourceKey;
  target: string;
  severity: "info" | "warning" | "critical";
  timestamp: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  category: "Company" | "Policy" | "Event" | "Holiday";
  author: string;
  publishedAt: string;
  accent: AccentColor;
}

export interface OperationsTaskItem {
  id: string;
  title: string;
  category: "Onboarding" | "Payroll Prep" | "Compliance" | "Offboarding";
  owner: string;
  dueDate: string;
  status: "Open" | "In Review" | "Completed";
  sensitive: boolean;
}
