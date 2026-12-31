"use client";

import React, { useMemo, useState } from "react";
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
import { DEMO_PLATFORM_TENANTS, DEMO_SUPPORT_TICKETS } from "@/data/rbacSeed";
import { useRole } from "@/context/RoleContext";
import { useToast } from "@/context/ToastContext";
import { generateId } from "@/lib/utils";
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

export default function TechnicalTeamPage() {
  const { auditLogs, logAudit } = useRole();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<PlatformSupportTicket[]>(DEMO_SUPPORT_TICKETS);
  const [sessions, setSessions] = useState<SupportSession[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<PlatformTenantSummary | null>(null);

  const [tenantName, setTenantName] = useState(DEMO_PLATFORM_TENANTS[0].name);
  const [ticketId, setTicketId] = useState(DEMO_SUPPORT_TICKETS[0].id);
  const [reason, setReason] = useState("");
  const [formErr, setFormErr] = useState("");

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

    for (const tenant of DEMO_PLATFORM_TENANTS) {
      const tenantTickets = tickets.filter((t) => t.tenantName === tenant.name);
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
  }, [tickets]);

  const companiesWithIssues = DEMO_PLATFORM_TENANTS.filter(
    (t) => companyIssues.get(t.id)?.hasProblem
  ).length;
  const openTickets = tickets.filter((t) => t.status !== "Resolved").length;
  const activeSessions = sessions.filter((s) => s.status === "Active").length;

  const advanceTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus =
          t.status === "Open" ? "In Progress" : t.status === "In Progress" ? "Resolved" : "Open";
        logAudit(
          `Updated support ticket to ${nextStatus}`,
          "platform_support",
          `${t.id} (${t.tenantName})`,
          "info"
        );
        showToast("Ticket updated", "success", `${t.id} marked as ${nextStatus}.`);
        return { ...t, status: nextStatus };
      })
    );
  };

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr("");
    if (!reason.trim()) return setFormErr("Enter a clear support reason before opening a session.");

    const created: SupportSession = {
      id: generateId("sup"),
      ticketId,
      tenantName,
      reason: reason.trim(),
      status: "Active",
      startedAt: new Date().toLocaleTimeString(),
    };
    setSessions((prev) => [created, ...prev]);
    logAudit(
      "Started audited Technical Team support session",
      "platform_support",
      `${tenantName} · ${ticketId}`,
      "warning"
    );
    showToast("Support session logged", "success", `Audited session opened for ${tenantName}.`);
    setReason("");
  };

  const handleCloseSession = (id: string, tenant: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, status: "Closed" } : s)));
    logAudit("Closed Technical Team support session", "platform_support", tenant, "info");
    showToast("Session closed", "info", `Support access closed for ${tenant}.`);
  };

  const handleJumpToSession = (tenant: PlatformTenantSummary, issueTicketId?: string) => {
    setTenantName(tenant.name);
    if (issueTicketId) setTicketId(issueTicketId);
    setSelectedTenant(null);
    document.getElementById("support-session-form")?.scrollIntoView({ behavior: "smooth" });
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
          description="Select any company to inspect active issues, update ticket status, or start an audited support session."
          badge={<Badge variant="teal" dot>Under Super Admin</Badge>}
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Companies With Issues"
            value={companiesWithIssues}
            icon={<AlertCircle className="h-5 w-5" />}
            accent="coral"
            sublabel={`Of ${DEMO_PLATFORM_TENANTS.length} monitored companies`}
          />
          <StatCard
            label="Open Support Tickets"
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
            description="Red dot indicates an active problem. Click any company to view details."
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
            {DEMO_PLATFORM_TENANTS.map((tenant) => {
              const info = companyIssues.get(tenant.id);
              const hasProblem = Boolean(info?.hasProblem);

              return (
                <button
                  key={tenant.id}
                  type="button"
                  onClick={() => setSelectedTenant(tenant)}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    hasProblem
                      ? "border-rose-200 bg-rose-50/40 hover:border-rose-300 hover:bg-rose-50/70 hover:shadow-sm"
                      : "border-slate-200/80 bg-white hover:border-emerald-300 hover:bg-emerald-50/30 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                        <Building2 className="h-4 w-4" />
                        <span
                          title={hasProblem ? "Active problem detected" : "No active problems"}
                          className={`absolute -right-1 -top-1 h-3 w-3 rounded-full ring-2 ring-white ${
                            hasProblem ? "bg-rose-500 animate-pulse" : "bg-emerald-500"
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{tenant.name}</p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {tenant.region}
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
                    <span className="text-[11px] font-medium text-slate-500">{tenant.plan}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Ticket Queue */}
          <Card className="lg:col-span-7">
            <CardHeader
              title="Support Ticket Queue"
              description="Click status badge to move Open → In Progress → Resolved"
            />
            <ul className="space-y-3">
              {tickets.map((t) => (
                <li
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/75 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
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
                      <span className="text-xs font-medium text-slate-500">{t.tenantName}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{t.subject}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => advanceTicket(t.id)}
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
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                options={DEMO_PLATFORM_TENANTS.map((t) => ({ value: t.name, label: t.name }))}
              />
              <Select
                label="Support Ticket"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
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

      {/* Company Problem Details Modal */}
      <Modal
        open={Boolean(selectedTenant)}
        onClose={() => setSelectedTenant(null)}
        title={selectedTenant?.name ?? "Company Details"}
        size="md"
        footer={
          selectedTenant ? (
            <>
              <Button variant="secondary" onClick={() => setSelectedTenant(null)}>
                Close
              </Button>
              <Button
                onClick={() =>
                  handleJumpToSession(selectedTenant, selectedInfo?.openTickets[0]?.id)
                }
              >
                <Activity className="h-4 w-4" />
                Start Support Session
              </Button>
            </>
          ) : undefined
        }
      >
        {selectedTenant && selectedInfo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-mono text-slate-500">
                  {selectedTenant.slug} · {selectedTenant.region}
                </p>
                <p className="text-slate-700">
                  {selectedTenant.plan} plan · {selectedTenant.activeUsers30d}/
                  {selectedTenant.seatCount} seats active
                </p>
              </div>
              <Badge variant={selectedInfo.hasProblem ? "coral" : "emerald"} dot>
                {selectedInfo.hasProblem ? "Problem Detected" : "Healthy"}
              </Badge>
            </div>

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
                    </div>
                    <p className="mt-1 text-xs text-rose-800/85">
                      Company workspace was created on {selectedTenant.createdAt} and has not
                      completed email/domain verification yet (0 active users).
                    </p>
                  </div>
                )}

                {selectedInfo.openTickets.map((t) => (
                  <div
                    key={t.id}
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
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{t.subject}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Reported {t.createdAt} · Status: {t.status}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => advanceTicket(t.id)}
                    >
                      {t.status === "Open" ? "Start Work" : "Mark Resolved"}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>No active problems for {selectedTenant.name}. All checks are healthy.</span>
              </div>
            )}

            {selectedInfo.resolvedTickets.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Recently Resolved
                </h4>
                {selectedInfo.resolvedTickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="truncate text-slate-700">
                      <span className="font-mono font-semibold text-slate-500">{t.id}</span> ·{" "}
                      {t.subject}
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
