"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, useSyncExternalStore, useEffect } from "react";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  AnnouncementItem,
  AuditLogEntry,
  InspectedCompany,
  InvitationRecord,
  OperationsTaskItem,
  PermissionAction,
  PlatformRole,
  ResourceKey,
} from "@/types/rbac";
import { canAccessRoute, hasPermission, ROLE_DEFINITIONS } from "@/lib/rbac";
import {
  DEMO_ANNOUNCEMENTS,
  DEMO_AUDIT_LOGS,
  DEMO_INVITATIONS,
  DEMO_OPERATIONS_TASKS,
} from "@/data/rbacSeed";
import { generateId, getTodayISO } from "@/lib/utils";

const ROLE_STORAGE_KEY = "pf_demo_role_v1";
const OPS_STORAGE_KEY = "pf_demo_hr_ops_v1";
const INVITES_STORAGE_KEY = "pf_demo_invitations_v1";
const AUDIT_STORAGE_KEY = "pf_demo_audit_logs_v1";
const INSPECT_STORAGE_KEY = "pf_tech_inspect_v1";

interface RoleContextValue {
  role: PlatformRole;
  roleInfo: (typeof ROLE_DEFINITIONS)[PlatformRole];
  hasHrOperations: boolean;
  isPlatformStaff: boolean;
  platformRole: "super_admin" | "technical_team" | null;
  inspectedCompany: InspectedCompany | null;
  startInspectingCompany: (company: InspectedCompany) => void;
  stopInspectingCompany: () => void;
  setRole: (nextRole: PlatformRole) => void;
  toggleHrOperations: () => void;
  can: (resource: ResourceKey, action: PermissionAction) => boolean;
  canVisit: (pathname: string) => ReturnType<typeof canAccessRoute>;
  invitations: InvitationRecord[];
  addInvitation: (inv: Omit<InvitationRecord, "id" | "status" | "sentAt" | "expiresAt" | "invitedBy">) => InvitationRecord;
  revokeInvitation: (id: string) => void;
  auditLogs: AuditLogEntry[];
  logAudit: (action: string, resource: ResourceKey, target: string, severity?: AuditLogEntry["severity"]) => void;
  announcements: AnnouncementItem[];
  operationsTasks: OperationsTaskItem[];
  toggleOpsTaskStatus: (id: string) => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  return fallback;
}

const emptySub = () => () => {};

function subscribeRoleStore(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("pf-role-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("pf-role-change", cb);
  };
}

function getRoleSnapshot(): PlatformRole {
  try {
    const saved = window.localStorage.getItem(ROLE_STORAGE_KEY) as PlatformRole | null;
    if (saved && saved in ROLE_DEFINITIONS) return saved;
  } catch {
    // ignore
  }
  return "company_owner";
}

function getOpsSnapshot(): boolean {
  try {
    const raw = window.localStorage.getItem(OPS_STORAGE_KEY);
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    // ignore
  }
  return ROLE_DEFINITIONS[getRoleSnapshot()].defaultHrOperations;
}

function getInspectSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(INSPECT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribeInspectStore(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("pf-inspect-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("pf-inspect-change", cb);
  };
}

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const isClient = useSyncExternalStore(emptySub, () => true, () => false);
  const role = useSyncExternalStore(subscribeRoleStore, getRoleSnapshot, () => "company_owner" as PlatformRole);
  const hasHrOperations = useSyncExternalStore(subscribeRoleStore, getOpsSnapshot, () => true);
  const inspectRaw = useSyncExternalStore(subscribeInspectStore, getInspectSnapshot, () => null);
  const inspectedCompany = useMemo<InspectedCompany | null>(() => {
    if (!inspectRaw) return null;
    try {
      return JSON.parse(inspectRaw) as InspectedCompany;
    } catch {
      return null;
    }
  }, [inspectRaw]);
  const [invitations, setInvitations] = useState<InvitationRecord[]>(() =>
    isClient ? loadJson(INVITES_STORAGE_KEY, DEMO_INVITATIONS) : DEMO_INVITATIONS
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    isClient ? loadJson(AUDIT_STORAGE_KEY, DEMO_AUDIT_LOGS) : DEMO_AUDIT_LOGS
  );
  const [operationsTasks, setOperationsTasks] = useState<OperationsTaskItem[]>(DEMO_OPERATIONS_TASKS);
  const [platformRole, setPlatformRole] = useState<"super_admin" | "technical_team" | null>(null);
  const isPlatformStaff = platformRole !== null;

  // Verify real platform admin / technical team status directly from Supabase Postgres
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    const supabase = createSupabaseClient();

    async function checkPlatformRole() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || cancelled) {
          setPlatformRole(null);
          return;
        }
        const { data } = await supabase
          .from("platform_admins")
          .select("user_id, platform_role")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!cancelled) {
          const detected =
            data?.platform_role === "technical_team"
              ? "technical_team"
              : data?.platform_role === "super_admin"
                ? "super_admin"
                : null;
          setPlatformRole(detected);
          if (detected === "technical_team") {
            try {
              window.localStorage.setItem(ROLE_STORAGE_KEY, "technical_team");
              window.localStorage.setItem(OPS_STORAGE_KEY, "true");
              window.dispatchEvent(new Event("pf-role-change"));
            } catch {
              // ignore
            }
          }
        }
      } catch {
        if (!cancelled) setPlatformRole(null);
      }
    }

    checkPlatformRole();
    const { data: sub } = supabase.auth.onAuthStateChange(() => checkPlatformRole());
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const startInspectingCompany = useCallback((company: InspectedCompany) => {
    try {
      window.sessionStorage.setItem(INSPECT_STORAGE_KEY, JSON.stringify(company));
      window.dispatchEvent(new Event("pf-inspect-change"));
    } catch {
      // ignore
    }
  }, []);

  const stopInspectingCompany = useCallback(() => {
    try {
      window.sessionStorage.removeItem(INSPECT_STORAGE_KEY);
      window.dispatchEvent(new Event("pf-inspect-change"));
    } catch {
      // ignore
    }
  }, []);

  const logAudit = useCallback(
    (
      action: string,
      resource: ResourceKey,
      target: string,
      severity: AuditLogEntry["severity"] = "info"
    ) => {
      const entry: AuditLogEntry = {
        id: generateId("aud"),
        actorName: ROLE_DEFINITIONS[role].demoUserName,
        actorRole: role,
        action,
        resource,
        target,
        severity,
        timestamp: new Date().toISOString(),
      };
      setAuditLogs((prev) => {
        const next = [entry, ...prev].slice(0, 50);
        try {
          window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [role]
  );

  const setRole = useCallback((nextRole: PlatformRole) => {
    const defaultOps = ROLE_DEFINITIONS[nextRole].defaultHrOperations;
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
      window.localStorage.setItem(OPS_STORAGE_KEY, String(defaultOps));
      window.dispatchEvent(new Event("pf-role-change"));
    } catch {
      // ignore
    }
  }, []);

  const toggleHrOperations = useCallback(() => {
    const next = !getOpsSnapshot();
    try {
      window.localStorage.setItem(OPS_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event("pf-role-change"));
    } catch {
      // ignore
    }
    const entry: AuditLogEntry = {
      id: generateId("aud"),
      actorName: ROLE_DEFINITIONS[role].demoUserName,
      actorRole: role,
      action: next
        ? "Enabled hr_operations specialist permission (demo preview)"
        : "Disabled hr_operations specialist permission (demo preview)",
      resource: "permissions",
      target: ROLE_DEFINITIONS[role].label,
      severity: "warning",
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((logs) => [entry, ...logs].slice(0, 50));
  }, [role]);

  const can = useCallback(
    (resource: ResourceKey, action: PermissionAction) =>
      hasPermission(role, resource, action, hasHrOperations),
    [role, hasHrOperations]
  );

  const canVisit = useCallback(
    (pathname: string) => canAccessRoute(role, pathname, hasHrOperations),
    [role, hasHrOperations]
  );

  const addInvitation = useCallback(
    (inv: Omit<InvitationRecord, "id" | "status" | "sentAt" | "expiresAt" | "invitedBy">) => {
      const exp = new Date();
      exp.setDate(exp.getDate() + 7);
      const created: InvitationRecord = {
        ...inv,
        id: generateId("inv"),
        status: "Pending",
        invitedBy: ROLE_DEFINITIONS[role].demoUserName,
        sentAt: getTodayISO(),
        expiresAt: exp.toISOString().slice(0, 10),
      };
      setInvitations((prev) => {
        const next = [created, ...prev];
        try {
          window.localStorage.setItem(INVITES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      logAudit(`Invited ${inv.role.replace("_", " ")}`, "invitations", inv.email, "info");
      return created;
    },
    [role, logAudit]
  );

  const revokeInvitation = useCallback(
    (id: string) => {
      setInvitations((prev) => {
        const target = prev.find((i) => i.id === id);
        const next = prev.map((i) => (i.id === id ? { ...i, status: "Revoked" as const } : i));
        try {
          window.localStorage.setItem(INVITES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        if (target) {
          logAudit("Revoked invitation", "invitations", target.email, "warning");
        }
        return next;
      });
    },
    [logAudit]
  );

  const toggleOpsTaskStatus = useCallback((id: string) => {
    setOperationsTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus =
          t.status === "Open" ? "In Review" : t.status === "In Review" ? "Completed" : "Open";
        return { ...t, status: nextStatus };
      })
    );
  }, []);

  const value = useMemo(
    () => ({
      role,
      roleInfo: ROLE_DEFINITIONS[role],
      hasHrOperations,
      isPlatformStaff,
      platformRole,
      inspectedCompany,
      startInspectingCompany,
      stopInspectingCompany,
      setRole,
      toggleHrOperations,
      can,
      canVisit,
      invitations,
      addInvitation,
      revokeInvitation,
      auditLogs,
      logAudit,
      announcements: DEMO_ANNOUNCEMENTS,
      operationsTasks,
      toggleOpsTaskStatus,
    }),
    [
      role,
      hasHrOperations,
      isPlatformStaff,
      platformRole,
      inspectedCompany,
      startInspectingCompany,
      stopInspectingCompany,
      setRole,
      toggleHrOperations,
      can,
      canVisit,
      invitations,
      addInvitation,
      revokeInvitation,
      auditLogs,
      logAudit,
      operationsTasks,
      toggleOpsTaskStatus,
    ]
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
