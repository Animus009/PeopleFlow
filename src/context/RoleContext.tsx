"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import type {
  AnnouncementItem,
  AuditLogEntry,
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

interface RoleContextValue {
  role: PlatformRole;
  roleInfo: (typeof ROLE_DEFINITIONS)[PlatformRole];
  hasHrOperations: boolean;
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

function loadInitialRole(): PlatformRole {
  if (typeof window === "undefined") return "company_owner";
  try {
    const saved = window.localStorage.getItem(ROLE_STORAGE_KEY) as PlatformRole | null;
    if (saved && saved in ROLE_DEFINITIONS) return saved;
  } catch {
    // ignore
  }
  return "company_owner";
}

function loadInitialOps(defaultVal: boolean): boolean {
  if (typeof window === "undefined") return defaultVal;
  try {
    const raw = window.localStorage.getItem(OPS_STORAGE_KEY);
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    // ignore
  }
  return defaultVal;
}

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

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<PlatformRole>(() => loadInitialRole());
  const [hasHrOperations, setHasHrOperations] = useState<boolean>(() =>
    loadInitialOps(ROLE_DEFINITIONS[loadInitialRole()].defaultHrOperations)
  );
  const [invitations, setInvitations] = useState<InvitationRecord[]>(() =>
    loadJson(INVITES_STORAGE_KEY, DEMO_INVITATIONS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    loadJson(AUDIT_STORAGE_KEY, DEMO_AUDIT_LOGS)
  );
  const [operationsTasks, setOperationsTasks] = useState<OperationsTaskItem[]>(DEMO_OPERATIONS_TASKS);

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
    setRoleState(nextRole);
    const defaultOps = ROLE_DEFINITIONS[nextRole].defaultHrOperations;
    setHasHrOperations(defaultOps);
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
      window.localStorage.setItem(OPS_STORAGE_KEY, String(defaultOps));
    } catch {
      // ignore
    }
  }, []);

  const toggleHrOperations = useCallback(() => {
    setHasHrOperations((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(OPS_STORAGE_KEY, String(next));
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
      return next;
    });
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
