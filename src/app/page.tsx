"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  CalendarOff,
  Activity,
  Plus,
  ArrowUpRight,
  Sparkles,
  Globe2,
  Clock3,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/Button";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { DepartmentChart } from "@/components/dashboard/DepartmentChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { UpcomingBirthdays } from "@/components/dashboard/UpcomingBirthdays";
import { PendingLeaves } from "@/components/dashboard/PendingLeaves";
import { getTodayISO } from "@/lib/utils";

export default function DashboardPage() {
  const { store, currentUser } = usePeopleFlow();
  const greetingName = currentUser?.fullName?.split(/\s+/)[0] || "Maya";

  const metrics = useMemo(() => {
    const totalEmployees = store.employees.length;
    const activeEmployees = store.employees.filter((e) => e.status === "Active").length;
    const onLeaveEmployees = store.employees.filter((e) => e.status === "On Leave").length;

    const today = getTodayISO();
    const todayRecords = store.attendance.filter((a) => a.date === today);
    const presentCount = todayRecords.filter(
      (r) => r.status === "Present" || r.status === "Late" || r.status === "Half Day"
    ).length;
    const eligibleCount = todayRecords.filter((r) => r.status !== "On Leave").length;
    const attendancePct = eligibleCount > 0 ? Math.round((presentCount / eligibleCount) * 100) : 0;

    const countryCount = new Set(store.employees.map((e) => e.country).filter(Boolean)).size;
    const pendingLeaves = store.leaveRequests.filter((l) => l.status === "Pending").length;

    return {
      totalEmployees,
      activeEmployees,
      onLeaveEmployees,
      attendancePct,
      presentCount,
      eligibleCount,
      countryCount,
      pendingLeaves,
    };
  }, [store.employees, store.attendance, store.leaveRequests]);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 sm:p-7 text-white shadow-[0_14px_38px_-16px_rgba(79,70,229,0.45)]">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/35 blur-[80px]" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-48 w-48 rounded-full bg-teal-400/25 blur-[70px]" />
        <div className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-25" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-indigo-100 backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-teal-300" />
              {todayLabel}
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Good morning, {greetingName} 👋
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-indigo-100/80">
              Here&apos;s your real-time pulse across{" "}
              <span className="font-semibold text-white">{store.settings.companyName}</span>.{" "}
              {metrics.pendingLeaves > 0
                ? `You have ${metrics.pendingLeaves} pending leave request${metrics.pendingLeaves === 1 ? "" : "s"} waiting for review.`
                : "All leave requests are currently up to date."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-indigo-100/80">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-sky-300" />
                {metrics.countryCount} active countries
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5 text-teal-300" />
                {store.shifts.length} global shifts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-soft" />
                {metrics.attendancePct}% checked in today
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/attendance">
              <Button
                variant="secondary"
                className="border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:border-white/30"
              >
                Attendance Log
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/employees?action=new">
              <Button variant="light">
                <Plus className="h-4 w-4" />
                Add Employee
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Employees"
          value={metrics.totalEmployees}
          icon={<Users className="h-5 w-5" />}
          accent="purple"
          trend="+14%"
          trendDirection="up"
          sublabel={`Across ${metrics.countryCount} countries`}
        />
        <StatCard
          label="Active Employees"
          value={metrics.activeEmployees}
          icon={<UserCheck className="h-5 w-5" />}
          accent="blue"
          trend={`${metrics.totalEmployees > 0 ? Math.round((metrics.activeEmployees / metrics.totalEmployees) * 100) : 0}%`}
          trendDirection="neutral"
          sublabel="Currently active roster"
        />
        <StatCard
          label="On Leave Today"
          value={metrics.onLeaveEmployees}
          icon={<CalendarOff className="h-5 w-5" />}
          accent="coral"
          trend={`${metrics.pendingLeaves} pending`}
          trendDirection="neutral"
          sublabel="Awaiting approval"
        />
        <StatCard
          label="Attendance Rate"
          value={`${metrics.attendancePct}%`}
          icon={<Activity className="h-5 w-5" />}
          accent="teal"
          trend="+2.4%"
          trendDirection="up"
          sublabel={`${metrics.presentCount}/${metrics.eligibleCount} checked in`}
        />
      </section>

      {/* Analytics Row: Growth + Attendance + Team Distribution */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <GrowthChart />
        </div>
        <div className="xl:col-span-4">
          <AttendanceChart />
        </div>
        <div className="xl:col-span-3">
          <DepartmentChart />
        </div>
      </section>

      {/* Operations Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <PendingLeaves />
        <RecentActivity />
        <UpcomingBirthdays />
      </section>
    </div>
  );
}
