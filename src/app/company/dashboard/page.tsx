"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  Building2,
  MailPlus,
  ShieldCheck,
  Rocket,
  ArrowRight,
  Settings,
  FileCheck2,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { DepartmentChart } from "@/components/dashboard/DepartmentChart";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { ROLE_DEFINITIONS } from "@/lib/rbac";

export default function CompanyDashboardPage() {
  const { store } = usePeopleFlow();
  const { invitations, auditLogs, revokeInvitation } = useRole();

  const pendingInvites = invitations.filter((i) => i.status === "Pending").length;
  const activeEmployees = store.employees.filter((e) => e.status === "Active").length;

  return (
    <RoleGuard
      allowedRoles={["company_owner"]}
      requiredResource="company_settings"
      requiredAction="view"
      title="Company Owner Only"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Company Owner Dashboard"
          description={`Full organization control, user invitations, permissions, and governance for ${store.settings.companyName}.`}
          badge={<Badge variant="blue" dot>Owner Scope · Full Org</Badge>}
          actions={
            <>
              <VideoGuideButton videoId="company-owner" />
              <Link href="/settings">
                <Button variant="secondary">
                  <Settings className="h-4 w-4" />
                  Company Settings
                </Button>
              </Link>
              <Link href="/onboarding">
                <Button>
                  <Rocket className="h-4 w-4" />
                  Onboarding &amp; Invites
                </Button>
              </Link>
            </>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Employees"
            value={store.employees.length}
            icon={<Users className="h-5 w-5" />}
            accent="blue"
            sublabel={`${activeEmployees} active`}
          />
          <StatCard
            label="Departments"
            value={store.departments.length}
            icon={<Building2 className="h-5 w-5" />}
            accent="teal"
            sublabel="Tenant-scoped teams"
          />
          <StatCard
            label="Pending Invitations"
            value={pendingInvites}
            icon={<MailPlus className="h-5 w-5" />}
            accent="purple"
            sublabel="Awaiting activation"
          />
          <StatCard
            label="Audit Events"
            value={auditLogs.length}
            icon={<ShieldCheck className="h-5 w-5" />}
            accent="amber"
            sublabel="Immutable trail"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <GrowthChart />
          </div>
          <div className="lg:col-span-4">
            <DepartmentChart />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Active Invitations */}
          <Card>
            <CardHeader
              title="HR & Employee Invitations"
              description="Pending account activations across your organization"
              action={
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700"
                >
                  Invite user
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <ul className="space-y-2.5">
              {invitations.slice(0, 5).map((inv) => (
                <li
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/75 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-bold text-slate-900">{inv.fullName}</p>
                      <Badge variant={ROLE_DEFINITIONS[inv.role].accent}>
                        {ROLE_DEFINITIONS[inv.role].shortLabel}
                      </Badge>
                      {inv.hrOperationsAccess && <Badge variant="purple">HR Ops</Badge>}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                      {inv.email} · {inv.departmentName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        inv.status === "Accepted"
                          ? "emerald"
                          : inv.status === "Pending"
                            ? "amber"
                            : "coral"
                      }
                    >
                      {inv.status}
                    </Badge>
                    {inv.status === "Pending" && (
                      <button
                        onClick={() => revokeInvitation(inv.id)}
                        className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Audit Log */}
          <Card>
            <CardHeader
              title="Security & Permission Audit Log"
              description="Role grants, invitations, and restricted data access"
              action={<FileCheck2 className="h-4 w-4 text-slate-400" />}
            />
            <ul className="space-y-2.5">
              {auditLogs.slice(0, 5).map((log) => (
                <li
                  key={log.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/75 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">{log.action}</p>
                    <Badge
                      variant={
                        log.severity === "critical"
                          ? "coral"
                          : log.severity === "warning"
                            ? "amber"
                            : "neutral"
                      }
                    >
                      {log.severity}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    By {log.actorName} ({ROLE_DEFINITIONS[log.actorRole].shortLabel}) · Target: {log.target}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </RoleGuard>
  );
}
