"use client";

import React, { useState } from "react";
import {
  Shield,
  Building2,
  Activity,
  LifeBuoy,
  Server,
  CreditCard,
  Search,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import {
  DEMO_PLATFORM_TENANTS,
  DEMO_PLATFORM_USAGE_SERIES,
  DEMO_SUPPORT_TICKETS,
} from "@/data/rbacSeed";
import { useRole } from "@/context/RoleContext";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";

function tenantStatusVariant(status: string) {
  if (status === "Active") return "emerald" as const;
  if (status === "Trial") return "blue" as const;
  if (status === "Pending Verification") return "amber" as const;
  return "coral" as const;
}

export default function SuperAdminPage() {
  const { auditLogs } = useRole();
  const { resetToMinimalData } = usePeopleFlow();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [minimalResetOpen, setMinimalResetOpen] = useState(false);

  const filteredTenants = DEMO_PLATFORM_TENANTS.filter(
    (t) =>
      !search.trim() ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.slug.toLowerCase().includes(search.toLowerCase()) ||
      t.plan.toLowerCase().includes(search.toLowerCase())
  );

  const totalSeats = DEMO_PLATFORM_TENANTS.reduce((sum, t) => sum + t.seatCount, 0);
  const totalMrr = DEMO_PLATFORM_TENANTS.reduce((sum, t) => sum + t.mrrUsd, 0);

  return (
    <RoleGuard
      allowedRoles={["super_admin", "technical_team"]}
      requiredResource="platform_tenants"
      requiredAction="view"
      title="Super Admin & Technical Team"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Super Admin — Platform Governance"
          description="Monitor tenant registrations, subscription plans, system health, and support operations."
          badge={<Badge variant="purple" dot>Demo Platform Data</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <VideoGuideButton videoId="super-admin" />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setMinimalResetOpen(true)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to 3 Sample Records
              </Button>
              <Link href="/technical-team">
                <Button size="sm">Technical Team Console</Button>
              </Link>
            </div>
          }
        />

        {/* Strict Isolation Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-violet-200/80 bg-gradient-to-r from-violet-50 to-indigo-50/70 px-4 py-3.5 text-xs text-violet-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
          <div>
            <p className="font-bold">Strict Platform vs. Customer Data Separation</p>
            <p className="mt-0.5 text-violet-800/85 leading-relaxed">
              Super Admins govern tenant metadata, plans, health, and support queues only. Customer
              employee records, salaries, documents, and attendance rows remain strictly isolated
              under organization-level Postgres RLS.
            </p>
          </div>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Registered Tenants"
            value={DEMO_PLATFORM_TENANTS.length}
            icon={<Building2 className="h-5 w-5" />}
            accent="purple"
            trend="+4"
            trendDirection="up"
            sublabel="Sample organizations"
          />
          <StatCard
            label="Provisioned Seats"
            value={totalSeats}
            icon={<Activity className="h-5 w-5" />}
            accent="blue"
            trend="+16%"
            trendDirection="up"
            sublabel="Across all plans"
          />
          <StatCard
            label="Monthly Plan Value"
            value={`$${totalMrr.toLocaleString()}`}
            icon={<CreditCard className="h-5 w-5" />}
            accent="teal"
            sublabel="Illustrative demo MRR"
          />
          <StatCard
            label="System Health"
            value="99.98%"
            icon={<Server className="h-5 w-5" />}
            accent="emerald"
            trend="Healthy"
            trendDirection="neutral"
            sublabel="API · Auth · Postgres"
          />
        </section>

        {/* Platform Growth Chart + Support Queue */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7 flex flex-col">
            <CardHeader
              title="Platform Tenant & Seat Growth"
              description="6-month platform adoption metrics (demo data)"
            />
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={DEMO_PLATFORM_USAGE_SERIES} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pfPlatFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="activeSeats"
                    stroke="#6d28d9"
                    strokeWidth={2.5}
                    fill="url(#pfPlatFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader
              title="Support Queue"
              description="Recent tenant inquiries"
              action={<LifeBuoy className="h-4 w-4 text-slate-400" />}
            />
            <ul className="space-y-3">
              {DEMO_SUPPORT_TICKETS.map((t) => (
                <li key={t.id} className="rounded-xl border border-slate-100 bg-slate-50/75 p-3">
                  <div className="flex items-center justify-between gap-2">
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
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900">{t.subject}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {t.tenantName} · {t.status}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Tenant Registry Table */}
        <Card padding="none" className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">Registered Organizations</h3>
              <p className="text-xs text-slate-500">Sample tenant records — zero customer HR data exposed</p>
            </div>
            <div className="w-full sm:w-64">
              <Input
                leftIcon={<Search className="h-4 w-4" />}
                placeholder="Search tenant or plan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3">Organization</th>
                  <th className="px-3 py-3">Plan</th>
                  <th className="px-3 py-3">Region</th>
                  <th className="px-3 py-3">Seats</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-5 pr-3">
                      <p className="font-semibold text-slate-900">{tenant.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">{tenant.slug}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={tenant.plan === "Enterprise" ? "purple" : tenant.plan === "Growth" ? "blue" : "neutral"}>
                        {tenant.plan}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{tenant.region}</td>
                    <td className="px-3 py-3 text-xs font-semibold text-slate-800 tabular-nums">
                      {tenant.activeUsers30d}/{tenant.seatCount}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={tenantStatusVariant(tenant.status)} dot>
                        {tenant.status}
                      </Badge>
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right text-xs text-slate-500">
                      {tenant.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Platform Audit Preview */}
        <Card>
          <CardHeader
            title="Platform Security & Audit Stream"
            description="Recent governance and permission events"
            action={<Shield className="h-4 w-4 text-violet-600" />}
          />
          <ul className="space-y-2.5 text-xs">
            {auditLogs.slice(0, 4).map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div>
                  <span className="font-semibold text-slate-900">{log.actorName}</span>{" "}
                  <span className="text-slate-600">{log.action}</span> —{" "}
                  <span className="font-medium text-slate-800">{log.target}</span>
                </div>
                <Badge variant={log.severity === "critical" ? "coral" : log.severity === "warning" ? "amber" : "neutral"}>
                  {log.severity}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <ConfirmDialog
        open={minimalResetOpen}
        onClose={() => setMinimalResetOpen(false)}
        onConfirm={() => {
          resetToMinimalData();
          showToast(
            "Workspace reset",
            "info",
            "Cleared extra data and kept 3 starter sample records."
          );
        }}
        title="Reset to 3 sample records?"
        message="This removes all extra records in your workspace and keeps just 3 sample employees, 3 departments, 2 leave requests, 2 shifts, 2 holidays, and 2 documents so you can see how PeopleFlow works cleanly."
        confirmLabel="Keep 3 Sample Records"
        variant="primary"
      />
    </RoleGuard>
  );
}
