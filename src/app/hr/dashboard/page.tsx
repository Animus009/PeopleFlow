"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Users,
  CalendarOff,
  Activity,
  FolderOpen,
  Briefcase,
  ArrowRight,
  Lock,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { PendingLeaves } from "@/components/dashboard/PendingLeaves";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { getTodayISO } from "@/lib/utils";

export default function HrDashboardPage() {
  const { store } = usePeopleFlow();
  const { hasHrOperations } = useRole();

  const metrics = useMemo(() => {
    const today = getTodayISO();
    const todayLogs = store.attendance.filter((a) => a.date === today);
    const present = todayLogs.filter(
      (r) => r.status === "Present" || r.status === "Late" || r.status === "Half Day"
    ).length;
    const eligible = todayLogs.filter((r) => r.status !== "On Leave").length;
    return {
      rate: eligible > 0 ? Math.round((present / eligible) * 100) : 0,
      pendingLeaves: store.leaveRequests.filter((l) => l.status === "Pending").length,
      onLeave: store.employees.filter((e) => e.status === "On Leave").length,
    };
  }, [store.attendance, store.employees, store.leaveRequests]);

  return (
    <RoleGuard
      allowedRoles={["company_owner", "hr_admin"]}
      requiredResource="hr_reports"
      requiredAction="view"
      title="HR Admin Access Required"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="HR Admin Dashboard"
          description="Workforce operations, onboarding, leave approvals, attendance, policies, and HR reports."
          badge={<Badge variant="teal" dot>HR Admin Workspace</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <VideoGuideButton videoId="hr-admin" />
              {hasHrOperations ? (
                <Link href="/operations">
                  <Button>
                    <Briefcase className="h-4 w-4" />
                    Open HR Operations
                  </Button>
                </Link>
              ) : (
                <Badge variant="neutral">HR Operations Restricted</Badge>
              )}
            </div>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Workforce Size"
            value={store.employees.length}
            icon={<Users className="h-5 w-5" />}
            accent="teal"
            sublabel={`${store.departments.length} departments`}
          />
          <StatCard
            label="Attendance Rate"
            value={`${metrics.rate}%`}
            icon={<Activity className="h-5 w-5" />}
            accent="blue"
            sublabel="Today's check-in rate"
          />
          <StatCard
            label="Pending Leaves"
            value={metrics.pendingLeaves}
            icon={<CalendarOff className="h-5 w-5" />}
            accent="coral"
            sublabel={`${metrics.onLeave} currently away`}
          />
          <StatCard
            label="HR Documents"
            value={store.documents.length}
            icon={<FolderOpen className="h-5 w-5" />}
            accent="purple"
            sublabel="Policies & contracts"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AttendanceChart />
          </div>
          <div className="lg:col-span-5">
            <PendingLeaves />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RecentActivity />
          </div>
          <Card className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <CardHeader
                title="HR Operations Specialist Access"
                description="Permission-controlled payroll, compliance & sensitive profiles"
                action={hasHrOperations ? <Badge variant="emerald">Enabled</Badge> : <Badge variant="amber">Locked</Badge>}
              />
              <p className="text-xs leading-relaxed text-slate-600">
                Sensitive compensation, banking, and national ID fields are separated from general
                HR records into <code className="font-mono text-[11px]">employee_sensitive_profiles</code>{" "}
                and require explicit <code className="font-mono text-[11px]">hr_operations</code>{" "}
                authorization.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              {hasHrOperations ? (
                <Link
                  href="/operations"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
                >
                  Enter HR Operations Specialist Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Lock className="h-3.5 w-3.5" />
                  Request hr_operations grant from your Company Owner
                </p>
              )}
            </div>
          </Card>
        </section>
      </div>
    </RoleGuard>
  );
}
