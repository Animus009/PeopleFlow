"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarOff,
  Clock3,
  Sun,
  FolderOpen,
  Megaphone,
  ArrowRight,
  Lock,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, getAttendanceStatusVariant, getLeaveStatusVariant } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { formatDate } from "@/lib/utils";

export default function EmployeeDashboardPage() {
  const { store } = usePeopleFlow();
  const { roleInfo, announcements } = useRole();

  // Match demo employee profile for self-service preview
  const selfProfile =
    store.employees.find((e) => e.email.toLowerCase() === roleInfo.demoUserEmail.toLowerCase()) ||
    store.employees[store.employees.length - 1];

  const myShift = store.shifts.find((s) => s.id === selfProfile?.shiftId);
  const myAttendance = selfProfile
    ? store.attendance
        .filter((a) => a.employeeId === selfProfile.id)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5)
    : [];
  const myLeaves = selfProfile
    ? store.leaveRequests.filter((l) => l.employeeId === selfProfile.id)
    : [];
  const myDocs = selfProfile
    ? store.documents.filter((d) => d.visibility === "Company-wide" || d.employeeId === selfProfile.id)
    : [];
  const upcomingHolidays = store.holidays.slice(0, 4);

  const usedAnnual = myLeaves
    .filter((l) => l.status === "Approved")
    .reduce((sum, l) => sum + l.days, 0);
  const remainingBalance = Math.max(0, 22 - usedAnnual);

  return (
    <RoleGuard
      allowedRoles={["company_owner", "hr_admin", "manager", "employee"]}
      title="Signed-in Employee Workspace"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title={`Welcome, ${selfProfile ? selfProfile.firstName : roleInfo.demoUserName}`}
          description="Your personal self-service hub for attendance, leave balances, schedule, holidays, documents, and announcements."
          badge={<Badge variant="coral" dot>Self-Service Scope</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <VideoGuideButton videoId="employee-guide" />
              <Link href="/leave?action=new">
                <Button>
                  <CalendarOff className="h-4 w-4" />
                  Request Leave
                </Button>
              </Link>
            </div>
          }
        />

        {/* Personal Profile Card */}
        {selfProfile && (
          <Card className="bg-gradient-to-r from-rose-50/70 via-white to-violet-50/70 border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar
                  firstName={selfProfile.firstName}
                  lastName={selfProfile.lastName}
                  gradient={selfProfile.avatarColor}
                  size="lg"
                />
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {selfProfile.firstName} {selfProfile.lastName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {selfProfile.jobTitle} · {selfProfile.workLocation}, {selfProfile.country}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-mono bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                      {selfProfile.employeeId}
                    </span>
                    <span>Manager: {selfProfile.manager || "—"}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-white border border-slate-200/80 px-3 py-2 text-[11px] text-slate-600">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                Only you can see your private records
              </div>
            </div>
          </Card>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Leave Balance"
            value={`${remainingBalance}d`}
            icon={<CalendarOff className="h-5 w-5" />}
            accent="coral"
            sublabel="Annual days remaining"
          />
          <StatCard
            label="Assigned Shift"
            value={myShift ? `${myShift.startTime}` : "Flex"}
            icon={<Clock3 className="h-5 w-5" />}
            accent="blue"
            sublabel={myShift ? `${myShift.name} (until ${myShift.endTime})` : "Standard hours"}
          />
          <StatCard
            label="Recent Logs"
            value={myAttendance.length}
            icon={<CalendarCheck2 className="h-5 w-5" />}
            accent="teal"
            sublabel="Personal check-ins"
          />
          <StatCard
            label="My Documents"
            value={myDocs.length}
            icon={<FolderOpen className="h-5 w-5" />}
            accent="purple"
            sublabel="Company & personal"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Personal Attendance */}
          <Card className="lg:col-span-6">
            <CardHeader
              title="My Recent Attendance"
              description="Your latest personal check-in records"
              action={
                <Link href="/attendance" className="text-xs font-semibold text-violet-600 hover:underline inline-flex items-center gap-1">
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            {myAttendance.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No attendance records logged yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {myAttendance.map((rec) => (
                  <li key={rec.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-semibold text-slate-800">{formatDate(rec.date, store.settings.dateFormat)}</p>
                      <p className="text-slate-400">
                        {rec.checkIn || "—"} – {rec.checkOut || "In progress"} · {rec.workMode}
                      </p>
                    </div>
                    <Badge variant={getAttendanceStatusVariant(rec.status)} dot>
                      {rec.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Leave Requests & Balances */}
          <Card className="lg:col-span-6">
            <CardHeader
              title="My Leave Requests & Balances"
              description="Track pending and approved time off"
              action={
                <Link href="/leave" className="text-xs font-semibold text-violet-600 hover:underline inline-flex items-center gap-1">
                  Manage <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-2">
                <p className="font-bold text-blue-700 text-base tabular-nums">{remainingBalance}</p>
                <p className="text-[10px] text-blue-600">Annual Left</p>
              </div>
              <div className="rounded-xl bg-rose-50/80 border border-rose-100 p-2">
                <p className="font-bold text-rose-700 text-base tabular-nums">12</p>
                <p className="text-[10px] text-rose-600">Sick Policy</p>
              </div>
              <div className="rounded-xl bg-teal-50/80 border border-teal-100 p-2">
                <p className="font-bold text-teal-700 text-base tabular-nums">6</p>
                <p className="text-[10px] text-teal-600">Personal</p>
              </div>
            </div>
            {myLeaves.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">You have no submitted leave requests.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {myLeaves.map((req) => (
                  <li key={req.id} className="flex items-center justify-between rounded-xl bg-slate-50/80 border border-slate-100 p-2.5">
                    <div>
                      <p className="font-semibold text-slate-800">{req.reason}</p>
                      <p className="text-slate-500">{req.startDate} ({req.days}d)</p>
                    </div>
                    <Badge variant={getLeaveStatusVariant(req.status)} dot>
                      {req.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Announcements */}
          <Card className="lg:col-span-7">
            <CardHeader
              title="Company Announcements"
              description="Latest updates from leadership and People Ops"
              action={<Megaphone className="h-4 w-4 text-violet-500" />}
            />
            <ul className="space-y-3">
              {announcements.map((ann) => (
                <li key={ann.id} className="rounded-xl border border-slate-100 bg-slate-50/75 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{ann.title}</p>
                    <Badge variant={ann.accent}>{ann.category}</Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.body}</p>
                  <p className="mt-1.5 text-[10px] text-slate-400">
                    {ann.author} · {ann.publishedAt}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          {/* Upcoming Holidays */}
          <Card className="lg:col-span-5">
            <CardHeader
              title="Upcoming Holidays"
              description="Global & regional days off"
              action={<Sun className="h-4 w-4 text-amber-500" />}
            />
            <ul className="space-y-2.5 text-xs">
              {upcomingHolidays.map((h) => (
                <li key={h.id} className="flex items-center justify-between rounded-xl bg-amber-50/60 border border-amber-100 p-3">
                  <div>
                    <p className="font-semibold text-slate-900">{h.name}</p>
                    <p className="text-slate-500">{h.country}</p>
                  </div>
                  <Badge variant="amber">{formatDate(h.date, store.settings.dateFormat)}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </RoleGuard>
  );
}
