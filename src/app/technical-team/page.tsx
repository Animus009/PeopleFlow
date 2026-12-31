"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Wrench,
  Server,
  LifeBuoy,
  ShieldCheck,
  CheckCircle2,
  Play,
  Activity,
  Building2,
  AlertCircle,
  ChevronRight,
  ExternalLink,
  Flag,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { TechFixBot } from "@/components/assistant/TechFixBot";
import { DEMO_PLATFORM_TENANTS, DEMO_SUPPORT_TICKETS } from "@/data/rbacSeed";
import { DASHBOARD_AREA_OPTIONS, getDashboardAreaLabel } from "@/lib/rbac";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useRole } from "@/context/RoleContext";
import { useToast } from "@/context/ToastContext";
import { generateId, getTodayISO } from "@/lib/utils";
import type { PlatformSupportTicket, PlatformTenantSummary } from "@/types/rbac";

interface SupportSession {
  id: string;
  ticketId: string;
  tenantName: string;
  reason: string;
  status: "Active" | "Closed";
  startedAt: string;
}

const HEALTH_SERVICES = [
  { name: "Supabase Auth (Gmail & Company Emails)", latency: "82ms" },
  { name: "Postgres RLS & Tenant Isolation", latency: "14ms" },
  { name: "Next.js Edge Proxy", latency: "61ms" },
  { name: "Protected Document Storage", latency: "95ms" },
];

const DASHBOARD_SELECT_OPTIONS = DASHBOARD_AREA_OPTIONS.map((opt) => ({
  value: opt.value,
  label: `${opt.group}: ${opt.label}`,
}));

function TechnicalTeamConsole() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramCompany = searchParams.get("company");
  const paramArea = searchParams.get("area");

  const { auditLogs, logAudit, role, isPlatformStaff, platformRole, startInspectingCompany } = useRole();
  const isTechTeam = platformRole === "technical_team" || role === "technical_team";
  const { showToast } = useToast();

  const [liveTenants, setLiveTenants] = useState<PlatformTenantSummary[]>([]);
  const [tickets, setTickets] = useState<PlatformSupportTicket[]>(DEMO_SUPPORT_TICKETS);
  const [sessions, setSessions] = useState<SupportSession[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(paramCompany);

  // Flag new problem state (inside company modal)
  const [flagArea, setFlagArea] = useState(
    paramArea && DASHBOARD_AREA_OPTIONS.some((o) => o.value === paramArea)
      ? paramArea
      : "overview"
  );
  const [flagPriority, setFlagPriority] = useState<PlatformSupportTicket["priority"]>("High");
  const [flagSummary, setFlagSummary] = useState("");
  const [flagErr, setFlagErr] = useState("");
  const [savingFlag, setSavingFlag] = useState(false);

  // Support session form
  const [sessionCompany, setSessionCompany] = useState(DEMO_PLATFORM_TENANTS[0].name);
  const [sessionTicketId, setSessionTicketId] = useState(DEMO_SUPPORT_TICKETS[0].id);
  const [reason, setReason] = useState("");
  const [formErr, setFormErr] = useState("");

  // Combine live Supabase companies first, then sample preview companies
  const allCompanies = useMemo<PlatformTenantSummary[]>(
    () => [...liveTenants, ...DEMO_PLATFORM_TENANTS],
    [liveTenants]
  );

  const selectedTenant = useMemo(
    () => allCompanies.find((t) => t.id === selectedTenantId) ?? null,
    [allCompanies, selectedTenantId]
  );

  useEffect(() => {
    if (!isSupabaseConfigured() || !isPlatformStaff) return;
    let cancelled = false;
    const supabase = createSupabaseClient();

    async function loadCloudData() {
      try {
        if (platformRole === "technical_team") {
          const { data: wsRows } = await supabase
            .from("workspaces")
            .select("id, name, created_at")
            .order("created_at", { ascending: false });

          if (wsRows && wsRows.length > 0 && !cancelled) {
            const { data: stateRows } = await supabase
              .from("workspace_state")
              .select("workspace_id, state");
            const countMap = new Map<string, number>();
            for (const s of stateRows ?? []) {
              const st = s.state as { employees?: unknown[] } | null;
              countMap.set(s.workspace_id, Array.isArray(st?.employees) ? st.employees.length : 0);
            }

            const mapped: PlatformTenantSummary[] = wsRows.map((ws) => ({
              id: ws.id,
              name: ws.name,
              slug: ws.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
              plan: "Growth",
              status: "Active",
              region: "live-cloud",
              seatCount: countMap.get(ws.id) ?? 0,
              activeUsers30d: countMap.get(ws.id) ?? 0,
              mrrUsd: 0,
              createdAt: String(ws.created_at).slice(0, 10),
              isLive: true,
            }));
            if (!cancelled) setLiveTenants(mapped);
          }
        }

        const { data: logRows } = await supabase
          .from("support_access_logs")
          .select("id, ticket_id, tenant_name, reason, status, created_at, dashboard_area, priority, issue_summary, workspace_id")
          .order("created_at", { ascending: false })
          .limit(50);

        if (logRows && logRows.length > 0 && !cancelled) {
          const cloudTickets: PlatformSupportTicket[] = logRows.map((row) => ({
            id: row.ticket_id,
            dbId: row.id,
            tenantName: row.tenant_name,
            subject: row.issue_summary || row.reason,
            dashboardArea: row.dashboard_area || "overview",
            priority: (row.priority as PlatformSupportTicket["priority"]) || "Medium",
            status: row.status === "Closed" ? "Resolved" : "Open",
            createdAt: String(row.created_at).slice(0, 10),
            workspaceId: row.workspace_id,
          }));
          setTickets([...cloudTickets, ...DEMO_SUPPORT_TICKETS]);
        }
      } catch {
        // Keep UI responsive with current state if cloud query fails
      }
    }

    loadCloudData();
    return () => {
      cancelled = true;
    };
  }, [isPlatformStaff, platformRole]);

  const companyIssues = useMemo(() => {
    const map = new Map<
      string,
      {
        openTickets: PlatformSupportTicket[];
        resolvedTickets: PlatformSupportTicket[];
        pendingVerification: boolean;
        hasProblem: boolean;
        problemCount: number;
      }
    >();

    for (const tenant of allCompanies) {
      const tenantTickets = tickets.filter(
        (t) =>
          (t.workspaceId && t.workspaceId === tenant.id) ||
          t.tenantName.toLowerCase() === tenant.name.toLowerCase()
      );
      const openTickets = tenantTickets.filter((t) => t.status !== "Resolved");
      const resolvedTickets = tenantTickets.filter((t) => t.status === "Resolved");
      const pendingVerification = tenant.status === "Pending Verification";
      const problemCount = openTickets.length + (pendingVerification ? 1 : 0);
      map.set(tenant.id, {
        openTickets,
        resolvedTickets,
        pendingVerification,
        hasProblem: problemCount > 0,
        problemCount,
      });
    }
    return map;
  }, [allCompanies, tickets]);

  const companiesWithIssues = allCompanies.filter(
    (t) => companyIssues.get(t.id)?.hasProblem
  ).length;
  const openTickets = tickets.filter((t) => t.status !== "Resolved").length;
  const activeSessions = sessions.filter((s) => s.status === "Active").length;

  const advanceTicket = async (ticket: PlatformSupportTicket) => {
    const nextStatus: PlatformSupportTicket["status"] =
      ticket.status === "Open"
        ? "In Progress"
        : ticket.status === "In Progress"
          ? "Resolved"
          : "Open";

    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id && t.dbId === ticket.dbId ? { ...t, status: nextStatus } : t))
    );

    if (ticket.dbId && isSupabaseConfigured() && isPlatformStaff) {
      try {
        const supabase = createSupabaseClient();
        await supabase
          .from("support_access_logs")
          .update({ status: nextStatus === "Resolved" ? "Closed" : "Active" })
          .eq("id", ticket.dbId);
      } catch {
        // non-blocking UI update already applied
      }
    }

    logAudit(
      `Updated support ticket to ${nextStatus}`,
      "platform_support",
      `${ticket.id} (${ticket.tenantName})`,
      "info"
    );
    showToast("Ticket updated", "success", `${ticket.id} marked as ${nextStatus}.`);
  };

  const resolveTicketsBatch = async (ticketsToResolve: PlatformSupportTicket[]) => {
    const keys = new Set(ticketsToResolve.map((t) => `${t.dbId ?? t.id}-${t.id}`));
    setTickets((prev) =>
      prev.map((t) =>
        keys.has(`${t.dbId ?? t.id}-${t.id}`) ? { ...t, status: "Resolved" as const } : t
      )
    );

    if (isSupabaseConfigured() && isPlatformStaff) {
      const dbIds = ticketsToResolve.map((t) => t.dbId).filter((id): id is string => Boolean(id));
      if (dbIds.length > 0) {
        try {
          const supabase = createSupabaseClient();
          await supabase
            .from("support_access_logs")
            .update({ status: "Closed" })
            .in("id", dbIds);
        } catch {
          // UI update already applied
        }
      }
    }

    showToast(
      "Auto-Fix complete",
      "success",
      `Resolved ${ticketsToResolve.length} open ${ticketsToResolve.length === 1 ? "issue" : "issues"}.`
    );
  };

  const handleOpenDashboard = (tenant: PlatformTenantSummary, areaValue: string) => {
    const area =
      DASHBOARD_AREA_OPTIONS.find((o) => o.value === areaValue) ?? DASHBOARD_AREA_OPTIONS[0];
    startInspectingCompany({
      id: tenant.id,
      name: tenant.name,
      isLive: Boolean(tenant.isLive),
    });
    logAudit(
      `Opened ${area.label} for troubleshooting`,
      "platform_support",
      tenant.name,
      "info"
    );
    setSelectedTenantId(null);
    router.push(area.href);
  };

  const handleFlagProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenant) return;
    setFlagErr("");
    const trimmed = flagSummary.trim();
    if (!trimmed) {
      setFlagErr("Describe the problem found in this dashboard.");
      return;
    }

    const newTicketId = `ISS-${Math.floor(100 + Math.random() * 900)}`;
    const areaLabel = getDashboardAreaLabel(flagArea);
    let dbId: string | undefined;

    try {
      setSavingFlag(true);
      if (isSupabaseConfigured() && isPlatformStaff) {
        const supabase = createSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: inserted, error: insertErr } = await supabase
            .from("support_access_logs")
            .insert({
              ticket_id: newTicketId,
              tenant_name: selectedTenant.name,
              tech_user_id: user.id,
              reason: `[${areaLabel}] ${trimmed}`,
              issue_summary: trimmed,
              dashboard_area: flagArea,
              priority: flagPriority,
              workspace_id: selectedTenant.isLive ? selectedTenant.id : null,
              status: "Active",
            })
            .select("id")
            .single();
          if (!insertErr && inserted) {
            dbId = inserted.id;
          }
        }
      }

      const created: PlatformSupportTicket = {
        id: newTicketId,
        dbId,
        tenantName: selectedTenant.name,
        workspaceId: selectedTenant.isLive ? selectedTenant.id : null,
        subject: trimmed,
        dashboardArea: flagArea,
        priority: flagPriority,
        status: "Open",
        createdAt: getTodayISO(),
      };
      setTickets((prev) => [created, ...prev]);
      logAudit(
        `Flagged ${flagPriority} issue in ${areaLabel}`,
        "platform_support",
        `${selectedTenant.name} · ${newTicketId}`,
        flagPriority === "Urgent" || flagPriority === "High" ? "warning" : "info"
      );
      showToast(
        "Problem flagged",
        "success",
        `${selectedTenant.name} marked with red dot (${areaLabel}).`
      );
      setFlagSummary("");
    } finally {
      setSavingFlag(false);
    }
  };

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr("");
    if (!reason.trim()) return setFormErr("Enter a clear support reason before opening a session.");

    const created: SupportSession = {
      id: generateId("sup"),
      ticketId: sessionTicketId,
      tenantName: sessionCompany,
      reason: reason.trim(),
      status: "Active",
      startedAt: new Date().toLocaleTimeString(),
    };
    setSessions((prev) => [created, ...prev]);
    logAudit(
      "Started audited Technical Team support session",
      "platform_support",
      `${sessionCompany} · ${sessionTicketId}`,
      "warning"
    );
    showToast("Support session logged", "success", `Audited session opened for ${sessionCompany}.`);
    setReason("");
  };

  const handleCloseSession = (id: string, tenant: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, status: "Closed" } : s)));
    logAudit("Closed Technical Team support session", "platform_support", tenant, "info");
    showToast("Session closed", "info", `Support access closed for ${tenant}.`);
  };

  const selectedInfo = selectedTenant ? companyIssues.get(selectedTenant.id) : null;

  return (
    <RoleGuard
      allowedRoles={["super_admin", "technical_team"]}
      requiredResource="platform_support"
      requiredAction="view"
      title="Technical Team & Super Admin Only"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Technical Team Console"
          description="Select any company to open its dashboards, pinpoint which area has a problem, and resolve active issues."
          badge={
            <Badge variant="teal" dot>
              {platformRole === "technical_team" ? "Full Dashboard Access" : "Under Super Admin"}
            </Badge>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Companies With Issues"
            value={companiesWithIssues}
            icon={<AlertCircle className="h-5 w-5" />}
            accent="coral"
            sublabel={`Of ${allCompanies.length} monitored companies`}
          />
          <StatCard
            label="Open Issues / Tickets"
            value={openTickets}
            icon={<LifeBuoy className="h-5 w-5" />}
            accent="amber"
            sublabel="Awaiting resolution"
          />
          <StatCard
            label="Active Support Sessions"
            value={activeSessions}
            icon={<Wrench className="h-5 w-5" />}
            accent="teal"
            sublabel="Audited tenant help"
          />
          <StatCard
            label="System Health"
            value="4 / 4"
            icon={<Server className="h-5 w-5" />}
            accent="emerald"
            sublabel="Services operational"
          />
        </section>

        {/* Monitored Companies with Red Dot Problem Indicators */}
        <Card>
          <CardHeader
            title="Companies"
            description="Red dot marks an active problem. Click any company to open its dashboards or flag where the problem is."
            action={
              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Problem
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Healthy
                </span>
              </div>
            }
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {allCompanies.map((tenant) => {
              const info = companyIssues.get(tenant.id);
              const hasProblem = Boolean(info?.hasProblem);

              return (
                <button
                  key={tenant.id}
                  type="button"
                  onClick={() => {
                    setSelectedTenantId(tenant.id);
                    const firstIssueArea = info?.openTickets[0]?.dashboardArea;
                    if (firstIssueArea) setFlagArea(firstIssueArea);
                  }}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    hasProblem
                      ? "border-rose-200 bg-rose-50/40 hover:border-rose-300 hover:bg-rose-50/70 hover:shadow-sm"
                      : "border-slate-200/80 bg-white hover:border-emerald-300 hover:bg-emerald-50/30 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                        <Building2 className="h-4 w-4" />
                        <span
                          title={hasProblem ? "Active problem detected" : "No active problems"}
                          className={`absolute -right-1 -top-1 h-3 w-3 rounded-full ring-2 ring-white ${
                            hasProblem ? "animate-pulse bg-rose-500" : "bg-emerald-500"
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{tenant.name}</p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {tenant.isLive ? "Live workspace" : tenant.region}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <Badge variant={hasProblem ? "coral" : "emerald"}>
                      {hasProblem
                        ? `${info?.problemCount} ${info?.problemCount === 1 ? "problem" : "problems"}`
                        : "Healthy"}
                    </Badge>
                    <Badge variant={tenant.isLive ? "blue" : "neutral"}>
                      {tenant.isLive ? "Live" : "Sample"}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {isTechTeam && (
          <TechFixBot
            companies={allCompanies}
            tickets={tickets}
            onResolveTickets={resolveTicketsBatch}
            onOpenDashboard={handleOpenDashboard}
            onLogAction={(companyName, areaLabel, resolvedCount) =>
              logAudit(
                resolvedCount > 0
                  ? `Tech Fix Bot resolved ${resolvedCount} issue(s) in ${areaLabel}`
                  : `Tech Fix Bot diagnosed ${areaLabel}`,
                "platform_support",
                companyName,
                "info"
              )
            }
          />
        )}

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Ticket Queue */}
          <Card className="lg:col-span-7">
            <CardHeader
              title="Reported Problems Queue"
              description="Click status badge to advance Open → In Progress → Resolved"
            />
            <ul className="space-y-3">
              {tickets.map((t) => (
                <li
                  key={`${t.dbId ?? t.id}-${t.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/75 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {t.status !== "Resolved" && (
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                      )}
                      <span className="font-mono text-[11px] font-bold text-slate-600">{t.id}</span>
                      <Badge
                        variant={
                          t.priority === "High" || t.priority === "Urgent"
                            ? "coral"
                            : t.priority === "Medium"
                              ? "amber"
                              : "neutral"
                        }
                      >
                        {t.priority}
                      </Badge>
                      <Badge variant="purple">{getDashboardAreaLabel(t.dashboardArea)}</Badge>
                      <span className="text-xs font-medium text-slate-500">{t.tenantName}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{t.subject}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void advanceTicket(t)}
                    className="cursor-pointer"
                    title="Click to update ticket status"
                  >
                    <Badge
                      variant={
                        t.status === "Resolved"
                          ? "emerald"
                          : t.status === "In Progress"
                            ? "amber"
                            : "blue"
                      }
                      dot
                    >
                      {t.status}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          {/* Start Audited Support Session */}
          <Card id="support-session-form" className="lg:col-span-5">
            <CardHeader
              title="Start Audited Support Session"
              description="Log reason before assisting a company"
            />
            <form onSubmit={handleStartSession} className="space-y-3.5" noValidate>
              {formErr && <p className="text-xs font-medium text-rose-600">{formErr}</p>}
              <Select
                label="Company"
                value={sessionCompany}
                onChange={(e) => setSessionCompany(e.target.value)}
                options={allCompanies.map((t) => ({ value: t.name, label: t.name }))}
              />
              <Select
                label="Support Ticket"
                value={sessionTicketId}
                onChange={(e) => setSessionTicketId(e.target.value)}
                options={tickets.map((t) => ({ value: t.id, label: `${t.id} — ${t.tenantName}` }))}
              />
              <Textarea
                label="Troubleshooting Reason"
                required
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Helping company fix SSO redirect URL..."
              />
              <Button type="submit" className="w-full">
                <Play className="h-4 w-4" />
                Open Audited Session
              </Button>
            </form>

            {sessions.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                {sessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {s.tenantName} ({s.ticketId})
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {s.reason} · {s.startedAt}
                      </p>
                    </div>
                    {s.status === "Active" ? (
                      <button
                        type="button"
                        onClick={() => handleCloseSession(s.id, s.tenantName)}
                        className="shrink-0 rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-slate-700 cursor-pointer"
                      >
                        Close
                      </button>
                    ) : (
                      <Badge variant="neutral">Closed</Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader
              title="System Diagnostics"
              description="Core platform services"
              action={<Server className="h-4 w-4 text-emerald-600" />}
            />
            <ul className="space-y-2.5 text-xs">
              {HEALTH_SERVICES.map((svc) => (
                <li
                  key={svc.name}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    {svc.name}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{svc.latency}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title="Audit Log"
              description="Recent troubleshooting actions"
              action={<ShieldCheck className="h-4 w-4 text-violet-600" />}
            />
            <ul className="space-y-2 text-xs">
              {auditLogs.slice(0, 5).map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div>
                    <span className="font-semibold text-slate-900">{log.actorName}</span>{" "}
                    <span className="text-slate-600">{log.action}</span> —{" "}
                    <span className="font-medium text-slate-800">{log.target}</span>
                  </div>
                  <Badge
                    variant={
                      log.severity === "warning"
                        ? "amber"
                        : log.severity === "critical"
                          ? "coral"
                          : "neutral"
                    }
                  >
                    {log.severity}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>

      {/* Company Problem & Dashboard Inspector Modal */}
      <Modal
        open={Boolean(selectedTenant)}
        onClose={() => setSelectedTenantId(null)}
        title={selectedTenant?.name ?? "Company Details"}
        size="lg"
        footer={
          selectedTenant ? (
            <Button variant="secondary" onClick={() => setSelectedTenantId(null)}>
              Close
            </Button>
          ) : undefined
        }
      >
        {selectedTenant && selectedInfo && (
          <div className="space-y-5">
            {/* Summary strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-mono text-slate-500">
                  {selectedTenant.slug} ·{" "}
                  {selectedTenant.isLive ? "Live Supabase workspace" : selectedTenant.region}
                </p>
                <p className="text-slate-700">
                  {selectedTenant.seatCount} employees / seats · Created {selectedTenant.createdAt}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={selectedTenant.isLive ? "blue" : "neutral"}>
                  {selectedTenant.isLive ? "Live" : "Sample"}
                </Badge>
                <Badge variant={selectedInfo.hasProblem ? "coral" : "emerald"} dot>
                  {selectedInfo.hasProblem ? "Problem Detected" : "Healthy"}
                </Badge>
              </div>
            </div>

            {/* Active Problems */}
            {selectedInfo.hasProblem ? (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  Active Problems ({selectedInfo.problemCount})
                </h4>

                {selectedInfo.pendingVerification && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      <p className="text-xs font-bold text-rose-900">
                        Account Verification Pending
                      </p>
                      <Badge variant="purple">Onboarding</Badge>
                    </div>
                    <p className="mt-1 text-xs text-rose-800/85">
                      Company workspace created {selectedTenant.createdAt} has not completed
                      verification yet.
                    </p>
                  </div>
                )}

                {selectedInfo.openTickets.map((t) => (
                  <div
                    key={`${t.dbId ?? t.id}-${t.id}`}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="font-mono text-[11px] font-bold text-slate-700">
                          {t.id}
                        </span>
                        <Badge
                          variant={
                            t.priority === "High" || t.priority === "Urgent" ? "coral" : "amber"
                          }
                        >
                          {t.priority}
                        </Badge>
                        <Badge variant="purple">{getDashboardAreaLabel(t.dashboardArea)}</Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{t.subject}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Reported {t.createdAt} · Status: {t.status}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() =>
                          handleOpenDashboard(selectedTenant, t.dashboardArea || "overview")
                        }
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void advanceTicket(t)}
                      >
                        {t.status === "Open" ? "Start Work" : "Mark Resolved"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>No active problems for {selectedTenant.name}.</span>
              </div>
            )}

            {/* Open Any Dashboard of This Company */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Open Any Dashboard for {selectedTenant.name}
                </h4>
                <Activity className="h-3.5 w-3.5 text-cyan-600" />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {DASHBOARD_AREA_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleOpenDashboard(selectedTenant, opt.value)}
                    className="flex items-center justify-between gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-all hover:border-cyan-300 hover:bg-cyan-50/60 hover:text-cyan-900 cursor-pointer"
                  >
                    <span className="truncate">{opt.label}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Flag Where the Problem Is in the Dashboard */}
            <form
              onSubmit={handleFlagProblem}
              className="space-y-3 rounded-2xl border border-rose-200/80 bg-rose-50/35 p-4"
              noValidate
            >
              <div className="flex items-center gap-2 text-xs font-bold text-rose-900">
                <Flag className="h-3.5 w-3.5 text-rose-600" />
                Report Where the Problem Is
              </div>
              {flagErr && <p className="text-xs font-medium text-rose-600">{flagErr}</p>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  label="Dashboard / Module"
                  value={flagArea}
                  onChange={(e) => setFlagArea(e.target.value)}
                  options={DASHBOARD_SELECT_OPTIONS}
                />
                <Select
                  label="Priority"
                  value={flagPriority}
                  onChange={(e) =>
                    setFlagPriority(e.target.value as PlatformSupportTicket["priority"])
                  }
                  options={[
                    { value: "Low", label: "Low" },
                    { value: "Medium", label: "Medium" },
                    { value: "High", label: "High" },
                    { value: "Urgent", label: "Urgent" },
                  ]}
                />
              </div>
              <Textarea
                label="Problem Description"
                required
                rows={2}
                value={flagSummary}
                onChange={(e) => setFlagSummary(e.target.value)}
                placeholder="Describe what is broken in this dashboard..."
              />
              <Button type="submit" variant="danger" size="sm" loading={savingFlag}>
                <Flag className="h-3.5 w-3.5" />
                Flag Problem (Red Dot)
              </Button>
            </form>

            {selectedInfo.resolvedTickets.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Recently Resolved
                </h4>
                {selectedInfo.resolvedTickets.map((t) => (
                  <div
                    key={`${t.dbId ?? t.id}-${t.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="truncate text-slate-700">
                      <span className="font-mono font-semibold text-slate-500">{t.id}</span> ·{" "}
                      {getDashboardAreaLabel(t.dashboardArea)} — {t.subject}
                    </span>
                    <Badge variant="emerald">Resolved</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </RoleGuard>
  );
}

export default function TechnicalTeamPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-400">Loading Technical Team console...</div>}>
      <TechnicalTeamConsole />
    </Suspense>
  );
}
