"use client";

import React, { useState } from "react";
import {
  Wrench,
  Server,
  LifeBuoy,
  ShieldCheck,
  CheckCircle2,
  Play,
  Lock,
  Activity,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DEMO_PLATFORM_TENANTS, DEMO_SUPPORT_TICKETS } from "@/data/rbacSeed";
import { useRole } from "@/context/RoleContext";
import { useToast } from "@/context/ToastContext";
import { generateId } from "@/lib/utils";
import type { PlatformSupportTicket } from "@/types/rbac";

interface SupportSession {
  id: string;
  ticketId: string;
  tenantName: string;
  reason: string;
  status: "Active" | "Closed";
  startedAt: string;
}

const HEALTH_SERVICES = [
  { name: "Supabase Auth (Gmail & Company Emails)", status: "Operational", latency: "82ms" },
  { name: "Postgres RLS & Tenant Isolation", status: "Operational", latency: "14ms" },
  { name: "Next.js Edge Proxy", status: "Operational", latency: "61ms" },
  { name: "Protected Document Storage", status: "Operational", latency: "95ms" },
];

export default function TechnicalTeamPage() {
  const { auditLogs, logAudit } = useRole();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<PlatformSupportTicket[]>(DEMO_SUPPORT_TICKETS);
  const [sessions, setSessions] = useState<SupportSession[]>([]);

  const [tenantName, setTenantName] = useState(DEMO_PLATFORM_TENANTS[0].name);
  const [ticketId, setTicketId] = useState(DEMO_SUPPORT_TICKETS[0].id);
  const [reason, setReason] = useState("");
  const [formErr, setFormErr] = useState("");

  const openTickets = tickets.filter((t) => t.status !== "Resolved").length;
  const activeSessions = sessions.filter((s) => s.status === "Active").length;

  const advanceTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus =
          t.status === "Open" ? "In Progress" : t.status === "In Progress" ? "Resolved" : "Open";
        logAudit(`Updated support ticket to ${nextStatus}`, "platform_support", `${t.id} (${t.tenantName})`, "info");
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
    logAudit("Started audited Technical Team support session", "platform_support", `${tenantName} · ${ticketId}`, "warning");
    showToast("Support session logged", "success", `Audited session opened for ${tenantName}.`);
    setReason("");
  };

  const handleCloseSession = (id: string, tenant: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, status: "Closed" } : s)));
    logAudit("Closed Technical Team support session", "platform_support", tenant, "info");
    showToast("Session closed", "info", `Support access closed for ${tenant}.`);
  };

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
          description="Resolve company support issues, monitor system health, and run audited tenant troubleshooting sessions."
          badge={<Badge variant="teal" dot>Under Super Admin</Badge>}
        />

        <div className="flex items-start gap-3 rounded-2xl border border-cyan-200/80 bg-gradient-to-r from-cyan-50 to-teal-50/70 px-4 py-3.5 text-xs text-cyan-950">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
          <div>
            <p className="font-bold">Audited Support Access Model</p>
            <p className="mt-0.5 leading-relaxed text-cyan-900/85">
              When a company requests technical help, the Technical Team (same owner email{" "}
              <code className="font-mono text-[11px]">aniketmukherjee988@gmail.com</code>) can open a
              reason-logged support session. Every action is recorded in{" "}
              <code className="font-mono text-[11px]">public.support_access_logs</code> and the
              immutable audit stream.
            </p>
          </div>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Open Support Tickets"
            value={openTickets}
            icon={<LifeBuoy className="h-5 w-5" />}
            accent="coral"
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
          <StatCard
            label="Audit Events"
            value={auditLogs.length}
            icon={<Activity className="h-5 w-5" />}
            accent="purple"
            sublabel="Tracked actions"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Ticket Queue */}
          <Card className="lg:col-span-7">
            <CardHeader
              title="Company Support Queue"
              description="Click status badge to move Open → In Progress → Resolved"
            />
            <ul className="space-y-3">
              {tickets.map((t) => (
                <li
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/75 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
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
          <Card className="lg:col-span-5">
            <CardHeader
              title="Start Audited Support Session"
              description="Log reason before assisting a company workspace"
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
                placeholder="e.g. Helping company fix SSO redirect URL per ticket..."
              />
              <Button type="submit" className="w-full">
                <Play className="h-4 w-4" />
                Open Audited Session
              </Button>
            </form>

            {sessions.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                {sessions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {s.tenantName} ({s.ticketId})
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {s.reason} · {s.startedAt}
                      </p>
                    </div>
                    {s.status === "Active" ? (
                      <button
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
                <li key={svc.name} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
                  <span className="flex items-center gap-2 font-medium text-slate-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    {svc.name}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{svc.latency}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title="Technical & Support Audit Log"
              description="Immutable record of troubleshooting actions"
              action={<ShieldCheck className="h-4 w-4 text-violet-600" />}
            />
            <ul className="space-y-2 text-xs">
              {auditLogs.slice(0, 5).map((log) => (
                <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                  <div>
                    <span className="font-semibold text-slate-900">{log.actorName}</span>{" "}
                    <span className="text-slate-600">{log.action}</span> —{" "}
                    <span className="font-medium text-slate-800">{log.target}</span>
                  </div>
                  <Badge variant={log.severity === "warning" ? "amber" : log.severity === "critical" ? "coral" : "neutral"}>
                    {log.severity}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </RoleGuard>
  );
}
