"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Users, CalendarCheck2, CalendarOff, Clock3, Check, X, Lock } from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, getAttendanceStatusVariant, getEmployeeStatusVariant } from "@/components/ui/Badge";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { useToast } from "@/context/ToastContext";
import { scopeEmployeesForRole } from "@/lib/rbac";
import { formatShortDate, getTodayISO } from "@/lib/utils";

export default function ManagerDashboardPage() {
  const { store, updateLeaveStatus } = usePeopleFlow();
  const { role, roleInfo, logAudit } = useRole();
  const { showToast } = useToast();

  // Team-scoped employees (demo scoping previews RLS manager_user_id policy)
  const teamMembers = useMemo(
    () =>
      scopeEmployeesForRole(
        store.employees,
        role === "manager" ? "manager" : "manager",
        role === "manager" ? roleInfo.demoUserName : "Aarav Mehta",
        role === "manager" ? roleInfo.demoUserEmail : "aarav.mehta@peopleflow.demo"
      ),
    [store.employees, role, roleInfo]
  );

  const teamIds = useMemo(() => new Set(teamMembers.map((m) => m.id)), [teamMembers]);
  const today = getTodayISO();

  const teamAttendance = store.attendance.filter(
    (a) => a.date === today && teamIds.has(a.employeeId)
  );
  const presentToday = teamAttendance.filter(
    (a) => a.status === "Present" || a.status === "Late" || a.status === "Half Day"
  ).length;

  const teamPendingLeaves = store.leaveRequests.filter(
    (r) => r.status === "Pending" && teamIds.has(r.employeeId)
  );

  const handleLeave = (id: string, status: "Approved" | "Rejected", name: string) => {
    updateLeaveStatus(id, status, roleInfo.demoUserName);
    logAudit(`${status} team leave`, "leave", name, "info");
    showToast(`Team leave ${status.toLowerCase()}`, status === "Approved" ? "success" : "info", `${name}'s request updated.`);
  };

  return (
    <RoleGuard
      allowedRoles={["company_owner", "hr_admin", "manager"]}
      requiredResource="attendance"
      requiredAction="approve"
      title="Manager Scope Required"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Manager Dashboard"
          description="Manage your assigned direct reports, team attendance, schedules, and leave approvals."
          badge={<Badge variant="amber" dot>Team Scope Only</Badge>}
          actions={<VideoGuideButton videoId="manager-guide" />}
        />

        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <strong>Team-Level Isolation:</strong> Managers can only view assigned direct reports
            and authorized team schedules. Salary, banking, and national ID fields are restricted by
            Postgres RLS (<code className="font-mono">employee_sensitive_profiles</code>).
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Assigned Team"
            value={teamMembers.length}
            icon={<Users className="h-5 w-5" />}
            accent="amber"
            sublabel="Direct reports + self"
          />
          <StatCard
            label="Present Today"
            value={presentToday}
            icon={<CalendarCheck2 className="h-5 w-5" />}
            accent="teal"
            sublabel={`of ${teamAttendance.length} scheduled`}
          />
          <StatCard
            label="Team Leave Requests"
            value={teamPendingLeaves.length}
            icon={<CalendarOff className="h-5 w-5" />}
            accent="coral"
            sublabel="Awaiting your approval"
          />
          <StatCard
            label="Active Shifts"
            value={new Set(teamMembers.map((m) => m.shiftId).filter(Boolean)).size}
            icon={<Clock3 className="h-5 w-5" />}
            accent="blue"
            sublabel="Team coverage"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader
              title="Assigned Team Roster"
              description="Only employees linked to your manager scope appear here"
            />
            <ul className="divide-y divide-slate-100">
              {teamMembers.map((member) => {
                const att = teamAttendance.find((a) => a.employeeId === member.id);
                const shift = store.shifts.find((s) => s.id === member.shiftId);
                return (
                  <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <Link href={`/employees/${member.id}`} className="flex items-center gap-3 min-w-0">
                      <Avatar firstName={member.firstName} lastName={member.lastName} gradient={member.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {member.firstName} {member.lastName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {member.jobTitle} · {shift ? `${shift.startTime}–${shift.endTime}` : "Flex"}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-2">
                      {att && (
                        <Badge variant={getAttendanceStatusVariant(att.status)}>
                          {att.status}
                        </Badge>
                      )}
                      <Badge variant={getEmployeeStatusVariant(member.status)} dot>
                        {member.status}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader
              title="Team Leave Approvals"
              description="Requests from your assigned team"
            />
            {teamPendingLeaves.length === 0 ? (
              <EmptyState
                icon={<CalendarOff className="h-5 w-5" />}
                title="No pending team requests"
                description="All leave requests from your direct reports are reviewed."
                className="py-8"
              />
            ) : (
              <ul className="space-y-3">
                {teamPendingLeaves.map((req) => {
                  const emp = teamMembers.find((m) => m.id === req.employeeId);
                  const lt = store.leaveTypes.find((t) => t.id === req.leaveTypeId);
                  const fullName = emp ? `${emp.firstName} ${emp.lastName}` : "Team Member";
                  return (
                    <li key={req.id} className="rounded-xl border border-slate-100 bg-slate-50/75 p-3 space-y-2.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900">{fullName}</p>
                          <Badge variant={lt?.accent || "blue"}>{lt?.name || "Leave"}</Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {formatShortDate(req.startDate)} – {formatShortDate(req.endDate)} ({req.days}d) · {req.reason}
                        </p>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleLeave(req.id, "Approved", fullName)}
                          className="inline-flex h-7.5 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleLeave(req.id, "Rejected", fullName)}
                          className="inline-flex h-7.5 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </section>
      </div>
    </RoleGuard>
  );
}
