"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, useSyncExternalStore, useEffect, useRef } from "react";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  PeopleFlowStore,
  Employee,
  Department,
  AttendanceRecord,
  LeaveType,
  LeaveRequest,
  Shift,
  Holiday,
  HRDocument,
  WorkspaceSettings,
  ActivityItem,
  AccentColor,
} from "@/types";
import { createMinimalSeedData, createSeedData } from "@/data/seedData";
import { generateId, getTodayISO } from "@/lib/utils";

const STORAGE_KEY = "peopleflow_hrms_store_v1";

export interface AuthUserInfo {
  id: string;
  email: string;
  fullName: string;
}

export type SyncStatus = "local" | "syncing" | "synced" | "error";

interface PeopleFlowContextValue {
  store: PeopleFlowStore;
  isLoaded: boolean;
  error: string | null;
  currentUser: AuthUserInfo | null;
  workspaceId: string | null;
  syncStatus: SyncStatus;
  clearError: () => void;
  resetDemoData: () => void;
  resetToMinimalData: () => void;
  exportAllData: () => string;

  // Employees
  addEmployee: (emp: Omit<Employee, "id">, actor?: string) => Employee;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  // Departments
  addDepartment: (dept: Omit<Department, "id" | "createdAt">, actor?: string) => Department;
  updateDepartment: (id: string, patch: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;

  // Attendance
  addAttendance: (record: Omit<AttendanceRecord, "id">) => AttendanceRecord;
  updateAttendance: (id: string, patch: Partial<AttendanceRecord>) => void;
  deleteAttendance: (id: string) => void;

  // Leave
  addLeaveType: (lt: Omit<LeaveType, "id">) => LeaveType;
  updateLeaveType: (id: string, patch: Partial<LeaveType>) => void;
  deleteLeaveType: (id: string) => void;
  addLeaveRequest: (req: Omit<LeaveRequest, "id" | "appliedOn" | "status">) => LeaveRequest;
  updateLeaveStatus: (
    id: string,
    status: "Approved" | "Rejected",
    reviewedBy?: string,
    reviewNote?: string
  ) => void;
  deleteLeaveRequest: (id: string) => void;

  // Shifts
  addShift: (shift: Omit<Shift, "id">) => Shift;
  updateShift: (id: string, patch: Partial<Shift>) => void;
  deleteShift: (id: string) => void;
  assignEmployeeShift: (employeeId: string, shiftId: string | undefined) => void;

  // Holidays
  addHoliday: (holiday: Omit<Holiday, "id">, actor?: string) => Holiday;
  updateHoliday: (id: string, patch: Partial<Holiday>) => void;
  deleteHoliday: (id: string) => void;

  // Documents
  addDocument: (doc: Omit<HRDocument, "id" | "uploadedAt">) => HRDocument;
  updateDocument: (id: string, patch: Partial<HRDocument>) => void;
  deleteDocument: (id: string) => void;

  // Settings
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
}

const PeopleFlowContext = createContext<PeopleFlowContextValue | null>(null);

function makeActivity(
  type: ActivityItem["type"],
  action: string,
  actor: string,
  target: string,
  accent: AccentColor
): ActivityItem {
  return {
    id: generateId("act"),
    type,
    action,
    actor,
    target,
    timestamp: new Date().toISOString(),
    accent,
  };
}

const emptySubscribe = () => () => {};

function loadInitialStore(): { store: PeopleFlowStore; error: string | null } {
  const seed = createSeedData();
  if (typeof window === "undefined") {
    return { store: seed, error: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PeopleFlowStore>;
      return {
        store: {
          employees: Array.isArray(parsed.employees) ? parsed.employees : seed.employees,
          departments: Array.isArray(parsed.departments) ? parsed.departments : seed.departments,
          attendance: Array.isArray(parsed.attendance) ? parsed.attendance : seed.attendance,
          leaveTypes: Array.isArray(parsed.leaveTypes) ? parsed.leaveTypes : seed.leaveTypes,
          leaveRequests: Array.isArray(parsed.leaveRequests) ? parsed.leaveRequests : seed.leaveRequests,
          shifts: Array.isArray(parsed.shifts) ? parsed.shifts : seed.shifts,
          holidays: Array.isArray(parsed.holidays) ? parsed.holidays : seed.holidays,
          documents: Array.isArray(parsed.documents) ? parsed.documents : seed.documents,
          activities: Array.isArray(parsed.activities) ? parsed.activities : seed.activities,
          settings: parsed.settings ? { ...seed.settings, ...parsed.settings } : seed.settings,
          lastUpdated: parsed.lastUpdated || seed.lastUpdated,
        },
        error: null,
      };
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return { store: seed, error: null };
  } catch (err) {
    return {
      store: seed,
      error:
        err instanceof Error
          ? `Could not load saved workspace data: ${err.message}. Showing default sample data.`
          : "Could not load saved workspace data.",
    };
  }
}

export function PeopleFlowProvider({ children }: { children: React.ReactNode }) {
  const isLoaded = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [initial] = useState(() => loadInitialStore());
  const [store, setStore] = useState<PeopleFlowStore>(initial.store);
  const [error, setError] = useState<string | null>(initial.error);
  const [currentUser, setCurrentUser] = useState<AuthUserInfo | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const workspaceIdRef = useRef<string | null>(null);

  // Sync workspace from Supabase when configured and user is signed in
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    const supabase = createSupabaseClient();

    async function hydrateFromCloud() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || cancelled) {
          setCurrentUser(null);
          setWorkspaceId(null);
          workspaceIdRef.current = null;
          setSyncStatus("local");
          return;
        }

        const displayName =
          (user.user_metadata?.full_name as string | undefined)?.trim() ||
          user.email?.split("@")[0] ||
          "Member";
        const companyName =
          (user.user_metadata?.company_name as string | undefined)?.trim() ||
          `${displayName}'s Workspace`;

        if (!cancelled) {
          setCurrentUser({ id: user.id, email: user.email || "", fullName: displayName });
          setSyncStatus("syncing");
        }

        // Check if Technical Team is inspecting a specific live company workspace
        let inspected: { id: string; name: string; isLive: boolean } | null = null;
        try {
          const rawInspect = window.sessionStorage.getItem("pf_tech_inspect_v1");
          if (rawInspect) inspected = JSON.parse(rawInspect);
        } catch {
          inspected = null;
        }

        const { data: platformRow } = await supabase
          .from("platform_admins")
          .select("platform_role")
          .eq("user_id", user.id)
          .maybeSingle();

        const isTechTeam = platformRow?.platform_role === "technical_team";

        if (isTechTeam && inspected?.isLive && inspected.id) {
          const { data: inspectSnap, error: inspectErr } = await supabase
            .from("workspace_state")
            .select("state")
            .eq("workspace_id", inspected.id)
            .maybeSingle();

          if (!inspectErr && inspectSnap?.state && typeof inspectSnap.state === "object") {
            if (!cancelled) {
              // Read-only inspection: clear workspaceIdRef so edits don't overwrite customer data
              workspaceIdRef.current = null;
              setWorkspaceId(inspected.id);
              setStore(inspectSnap.state as PeopleFlowStore);
              setSyncStatus("synced");
            }
            return;
          }
        }

        // Look up existing workspace membership
        const { data: membership, error: memErr } = await supabase
          .from("workspace_members")
          .select("workspace_id")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

        if (memErr) throw memErr;

        let activeWsId = membership?.workspace_id ?? null;

        // Do not auto-provision an empty personal workspace for Technical Team accounts
        if (!activeWsId && isTechTeam) {
          if (!cancelled) {
            workspaceIdRef.current = null;
            setWorkspaceId(null);
            setSyncStatus("synced");
          }
          return;
        }

        // First-time authenticated user: auto-provision isolated workspace
        if (!activeWsId) {
          const { data: ws, error: wsErr } = await supabase
            .from("workspaces")
            .insert({
              name: companyName,
              support_email: user.email || null,
              created_by: user.id,
            })
            .select("id")
            .single();
          if (wsErr) throw wsErr;
          activeWsId = ws.id;

          const { error: joinErr } = await supabase.from("workspace_members").insert({
            workspace_id: activeWsId,
            user_id: user.id,
            role: "owner",
            full_name: displayName,
          });
          if (joinErr) throw joinErr;
        }

        if (cancelled || !activeWsId) return;
        workspaceIdRef.current = activeWsId;
        setWorkspaceId(activeWsId);

        // Fetch cloud workspace snapshot
        const { data: snap, error: snapErr } = await supabase
          .from("workspace_state")
          .select("state")
          .eq("workspace_id", activeWsId)
          .maybeSingle();

        if (snapErr) throw snapErr;

        if (snap?.state && typeof snap.state === "object") {
          const cloudState = snap.state as PeopleFlowStore;
          if (!cancelled) {
            setStore(cloudState);
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudState));
            } catch {
              // ignore local cache write failure
            }
            setSyncStatus("synced");
          }
        } else {
          // Seed initial cloud state for the new workspace
          const seeded = createSeedData();
          seeded.settings.companyName = companyName;
          if (user.email) seeded.settings.supportEmail = user.email;
          const { error: upsertErr } = await supabase.from("workspace_state").upsert({
            workspace_id: activeWsId,
            state: seeded,
            updated_at: new Date().toISOString(),
          });
          if (upsertErr) throw upsertErr;
          if (!cancelled) {
            setStore(seeded);
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
            } catch {
              // ignore
            }
            setSyncStatus("synced");
          }
        }
      } catch (err) {
        if (!cancelled) {
          setSyncStatus("error");
          setError(
            err instanceof Error
              ? `Cloud sync issue: ${err.message}. Changes remain saved locally.`
              : "Could not sync workspace with cloud database."
          );
        }
      }
    }

    hydrateFromCloud();

    const handleInspectChange = () => {
      hydrateFromCloud();
    };
    window.addEventListener("pf-inspect-change", handleInspectChange);

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") hydrateFromCloud();
      if (event === "SIGNED_OUT") {
        setCurrentUser(null);
        setWorkspaceId(null);
        workspaceIdRef.current = null;
        setSyncStatus("local");
        try {
          window.sessionStorage.removeItem("pf_tech_inspect_v1");
        } catch {
          // ignore
        }
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener("pf-inspect-change", handleInspectChange);
      sub.subscription.unsubscribe();
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  const persistToCloud = useCallback((next: PeopleFlowStore) => {
    const wsId = workspaceIdRef.current;
    if (!wsId || !isSupabaseConfigured()) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    setSyncStatus("syncing");
    syncTimerRef.current = setTimeout(async () => {
      try {
        const supabase = createSupabaseClient();
        const { error: upsertErr } = await supabase.from("workspace_state").upsert({
          workspace_id: wsId,
          state: next,
          updated_at: new Date().toISOString(),
        });
        if (upsertErr) throw upsertErr;
        setSyncStatus("synced");
      } catch (err) {
        setSyncStatus("error");
        setError(
          err instanceof Error
            ? `Failed to sync changes to cloud: ${err.message}`
            : "Failed to sync changes to cloud database."
        );
      }
    }, 350);
  }, []);

  const commit = useCallback(
    (updater: (prev: PeopleFlowStore) => PeopleFlowStore) => {
      setStore((prev) => {
        const next = {
          ...updater(prev),
          lastUpdated: new Date().toISOString(),
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          setError(null);
        } catch (err) {
          setError(
            err instanceof Error
              ? `Failed to save changes locally: ${err.message}`
              : "Failed to save changes to browser localStorage."
          );
        }
        persistToCloud(next);
        return next;
      });
    },
    [persistToCloud]
  );

  const clearError = useCallback(() => setError(null), []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedData();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset browser storage.");
    }
    setStore(fresh);
    persistToCloud(fresh);
  }, [persistToCloud]);

  const resetToMinimalData = useCallback(() => {
    const minimal = createMinimalSeedData();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(minimal));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset browser storage.");
    }
    setStore(minimal);
    persistToCloud(minimal);
  }, [persistToCloud]);

  const exportAllData = useCallback(() => {
    return JSON.stringify(store, null, 2);
  }, [store]);

  // Employees
  const addEmployee = useCallback(
    (emp: Omit<Employee, "id">, actor = "Admin") => {
      const created: Employee = { ...emp, id: generateId("emp") };
      commit((prev) => ({
        ...prev,
        employees: [created, ...prev.employees],
        activities: [
          makeActivity(
            "employee",
            "added new employee",
            actor,
            `${created.firstName} ${created.lastName}`,
            "purple"
          ),
          ...prev.activities.slice(0, 29),
        ],
      }));
      return created;
    },
    [commit]
  );

  const updateEmployee = useCallback(
    (id: string, patch: Partial<Employee>) => {
      commit((prev) => {
        const existing = prev.employees.find((e) => e.id === id);
        if (!existing) return prev;
        const updated = { ...existing, ...patch };
        return {
          ...prev,
          employees: prev.employees.map((e) => (e.id === id ? updated : e)),
          activities: [
            makeActivity(
              "employee",
              "updated profile for",
              "Admin (Demo)",
              `${updated.firstName} ${updated.lastName}`,
              "blue"
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
    },
    [commit]
  );

  const deleteEmployee = useCallback(
    (id: string) => {
      commit((prev) => {
        const target = prev.employees.find((e) => e.id === id);
        if (!target) return prev;
        return {
          ...prev,
          employees: prev.employees.filter((e) => e.id !== id),
          attendance: prev.attendance.filter((a) => a.employeeId !== id),
          leaveRequests: prev.leaveRequests.filter((l) => l.employeeId !== id),
          activities: [
            makeActivity(
              "employee",
              "removed employee record",
              "Admin (Demo)",
              `${target.firstName} ${target.lastName}`,
              "coral"
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
    },
    [commit]
  );

  // Departments
  const addDepartment = useCallback(
    (dept: Omit<Department, "id" | "createdAt">, actor = "Admin") => {
      const created: Department = {
        ...dept,
        id: generateId("dept"),
        createdAt: getTodayISO(),
      };
      commit((prev) => ({
        ...prev,
        departments: [...prev.departments, created],
        activities: [
          makeActivity("department", "created department", actor, created.name, created.accent),
          ...prev.activities.slice(0, 29),
        ],
      }));
      return created;
    },
    [commit]
  );

  const updateDepartment = useCallback(
    (id: string, patch: Partial<Department>) => {
      commit((prev) => {
        const existing = prev.departments.find((d) => d.id === id);
        if (!existing) return prev;
        const updated = { ...existing, ...patch };
        return {
          ...prev,
          departments: prev.departments.map((d) => (d.id === id ? updated : d)),
          activities: [
            makeActivity("department", "updated department", "Admin (Demo)", updated.name, updated.accent),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
    },
    [commit]
  );

  const deleteDepartment = useCallback(
    (id: string) => {
      commit((prev) => {
        const target = prev.departments.find((d) => d.id === id);
        if (!target) return prev;
        return {
          ...prev,
          departments: prev.departments.filter((d) => d.id !== id),
          employees: prev.employees.map((e) => (e.departmentId === id ? { ...e, departmentId: "" } : e)),
          activities: [
            makeActivity("department", "deleted department", "Admin (Demo)", target.name, "coral"),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
    },
    [commit]
  );

  // Attendance
  const addAttendance = useCallback(
    (record: Omit<AttendanceRecord, "id">) => {
      const created: AttendanceRecord = { ...record, id: generateId("att") };
      commit((prev) => {
        const emp = prev.employees.find((e) => e.id === record.employeeId);
        return {
          ...prev,
          attendance: [created, ...prev.attendance],
          activities: [
            makeActivity(
              "attendance",
              `logged ${record.status.toLowerCase()} attendance for`,
              "Admin (Demo)",
              emp ? `${emp.firstName} ${emp.lastName}` : "Employee",
              "teal"
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
      return created;
    },
    [commit]
  );

  const updateAttendance = useCallback(
    (id: string, patch: Partial<AttendanceRecord>) => {
      commit((prev) => ({
        ...prev,
        attendance: prev.attendance.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    },
    [commit]
  );

  const deleteAttendance = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        attendance: prev.attendance.filter((r) => r.id !== id),
      }));
    },
    [commit]
  );

  // Leave Types
  const addLeaveType = useCallback(
    (lt: Omit<LeaveType, "id">) => {
      const created: LeaveType = { ...lt, id: generateId("lt") };
      commit((prev) => ({
        ...prev,
        leaveTypes: [...prev.leaveTypes, created],
      }));
      return created;
    },
    [commit]
  );

  const updateLeaveType = useCallback(
    (id: string, patch: Partial<LeaveType>) => {
      commit((prev) => ({
        ...prev,
        leaveTypes: prev.leaveTypes.map((lt) => (lt.id === id ? { ...lt, ...patch } : lt)),
      }));
    },
    [commit]
  );

  const deleteLeaveType = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        leaveTypes: prev.leaveTypes.filter((lt) => lt.id !== id),
      }));
    },
    [commit]
  );

  // Leave Requests
  const addLeaveRequest = useCallback(
    (req: Omit<LeaveRequest, "id" | "appliedOn" | "status">) => {
      const created: LeaveRequest = {
        ...req,
        id: generateId("lr"),
        appliedOn: getTodayISO(),
        status: "Pending",
      };
      commit((prev) => {
        const emp = prev.employees.find((e) => e.id === req.employeeId);
        const lt = prev.leaveTypes.find((t) => t.id === req.leaveTypeId);
        return {
          ...prev,
          leaveRequests: [created, ...prev.leaveRequests],
          activities: [
            makeActivity(
              "leave",
              `submitted ${lt?.name || "leave"} request`,
              emp ? `${emp.firstName} ${emp.lastName}` : "Employee",
              `${created.days} day${created.days === 1 ? "" : "s"}`,
              "blue"
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
      return created;
    },
    [commit]
  );

  const updateLeaveStatus = useCallback(
    (
      id: string,
      status: "Approved" | "Rejected",
      reviewedBy = "Admin (Demo)",
      reviewNote?: string
    ) => {
      commit((prev) => {
        const target = prev.leaveRequests.find((r) => r.id === id);
        if (!target) return prev;
        const emp = prev.employees.find((e) => e.id === target.employeeId);
        const today = getTodayISO();
        const isActiveToday = status === "Approved" && target.startDate <= today && target.endDate >= today;

        return {
          ...prev,
          leaveRequests: prev.leaveRequests.map((r) =>
            r.id === id ? { ...r, status, reviewedBy, reviewNote } : r
          ),
          employees: isActiveToday
            ? prev.employees.map((e) => (e.id === target.employeeId ? { ...e, status: "On Leave" } : e))
            : prev.employees,
          activities: [
            makeActivity(
              "leave",
              `${status.toLowerCase()} leave request for`,
              reviewedBy,
              emp ? `${emp.firstName} ${emp.lastName}` : "Employee",
              status === "Approved" ? "teal" : "coral"
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });
    },
    [commit]
  );

  const deleteLeaveRequest = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        leaveRequests: prev.leaveRequests.filter((r) => r.id !== id),
      }));
    },
    [commit]
  );

  // Shifts
  const addShift = useCallback(
    (shift: Omit<Shift, "id">) => {
      const created: Shift = { ...shift, id: generateId("shift") };
      commit((prev) => ({
        ...prev,
        shifts: [...prev.shifts, created],
        activities: [
          makeActivity("shift", "created shift schedule", "Admin (Demo)", created.name, created.accent),
          ...prev.activities.slice(0, 29),
        ],
      }));
      return created;
    },
    [commit]
  );

  const updateShift = useCallback(
    (id: string, patch: Partial<Shift>) => {
      commit((prev) => ({
        ...prev,
        shifts: prev.shifts.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
    },
    [commit]
  );

  const deleteShift = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        shifts: prev.shifts.filter((s) => s.id !== id),
        employees: prev.employees.map((e) => (e.shiftId === id ? { ...e, shiftId: undefined } : e)),
      }));
    },
    [commit]
  );

  const assignEmployeeShift = useCallback(
    (employeeId: string, shiftId: string | undefined) => {
      commit((prev) => ({
        ...prev,
        employees: prev.employees.map((e) => (e.id === employeeId ? { ...e, shiftId } : e)),
      }));
    },
    [commit]
  );

  // Holidays
  const addHoliday = useCallback(
    (holiday: Omit<Holiday, "id">, actor = "Admin") => {
      const created: Holiday = { ...holiday, id: generateId("hol") };
      commit((prev) => ({
        ...prev,
        holidays: [...prev.holidays, created].sort((a, b) => a.date.localeCompare(b.date)),
        activities: [
          makeActivity("holiday", "added holiday", actor, created.name, "purple"),
          ...prev.activities.slice(0, 29),
        ],
      }));
      return created;
    },
    [commit]
  );

  const updateHoliday = useCallback(
    (id: string, patch: Partial<Holiday>) => {
      commit((prev) => ({
        ...prev,
        holidays: prev.holidays
          .map((h) => (h.id === id ? { ...h, ...patch } : h))
          .sort((a, b) => a.date.localeCompare(b.date)),
      }));
    },
    [commit]
  );

  const deleteHoliday = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        holidays: prev.holidays.filter((h) => h.id !== id),
      }));
    },
    [commit]
  );

  // Documents
  const addDocument = useCallback(
    (doc: Omit<HRDocument, "id" | "uploadedAt">) => {
      const created: HRDocument = {
        ...doc,
        id: generateId("doc"),
        uploadedAt: getTodayISO(),
      };
      commit((prev) => ({
        ...prev,
        documents: [created, ...prev.documents],
        activities: [
          makeActivity("document", "uploaded document", doc.uploadedBy, created.title, "blue"),
          ...prev.activities.slice(0, 29),
        ],
      }));
      return created;
    },
    [commit]
  );

  const updateDocument = useCallback(
    (id: string, patch: Partial<HRDocument>) => {
      commit((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      }));
    },
    [commit]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
      }));
    },
    [commit]
  );

  // Settings
  const updateSettings = useCallback(
    (patch: Partial<WorkspaceSettings>) => {
      commit((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
        activities: [
          makeActivity("settings", "updated workspace preferences", "Admin (Demo)", "Settings", "amber"),
          ...prev.activities.slice(0, 29),
        ],
      }));
    },
    [commit]
  );

  const value = useMemo(
    () => ({
      store,
      isLoaded,
      error,
      currentUser,
      workspaceId,
      syncStatus,
      clearError,
      resetDemoData,
      resetToMinimalData,
      exportAllData,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addDepartment,
      updateDepartment,
      deleteDepartment,
      addAttendance,
      updateAttendance,
      deleteAttendance,
      addLeaveType,
      updateLeaveType,
      deleteLeaveType,
      addLeaveRequest,
      updateLeaveStatus,
      deleteLeaveRequest,
      addShift,
      updateShift,
      deleteShift,
      assignEmployeeShift,
      addHoliday,
      updateHoliday,
      deleteHoliday,
      addDocument,
      updateDocument,
      deleteDocument,
      updateSettings,
    }),
    [
      store,
      isLoaded,
      error,
      currentUser,
      workspaceId,
      syncStatus,
      clearError,
      resetDemoData,
      resetToMinimalData,
      exportAllData,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addDepartment,
      updateDepartment,
      deleteDepartment,
      addAttendance,
      updateAttendance,
      deleteAttendance,
      addLeaveType,
      updateLeaveType,
      deleteLeaveType,
      addLeaveRequest,
      updateLeaveStatus,
      deleteLeaveRequest,
      addShift,
      updateShift,
      deleteShift,
      assignEmployeeShift,
      addHoliday,
      updateHoliday,
      deleteHoliday,
      addDocument,
      updateDocument,
      deleteDocument,
      updateSettings,
    ]
  );

  return <PeopleFlowContext.Provider value={value}>{children}</PeopleFlowContext.Provider>;
}

export function usePeopleFlow() {
  const ctx = useContext(PeopleFlowContext);
  if (!ctx) throw new Error("usePeopleFlow must be used within PeopleFlowProvider");
  return ctx;
}
