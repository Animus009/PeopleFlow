"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Users,
  CalendarCheck2,
  ShieldCheck,
  TrendingUp,
  Globe2,
  Clock3,
} from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Brand Showcase */}
      <aside className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-12 text-white">
        {/* Ambient colorful glows */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-violet-600/35 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-blue-500/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-80 w-80 rounded-full bg-teal-400/25 blur-[100px]" />
        <div className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-40" />

        {/* Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/login" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-blue-500 to-teal-400 shadow-lg shadow-violet-500/30 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-white leading-none">
                PeopleFlow
              </p>
              <p className="text-[11px] font-medium text-indigo-200/80 mt-0.5">
                People First. Work Smarter.
              </p>
            </div>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-indigo-100 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
            Global HRMS Platform
          </span>
        </div>

        {/* Headline & Floating Dashboard Preview */}
        <div className="relative z-10 my-auto py-10">
          <h1 className="max-w-xl text-4xl xl:text-[46px] font-extrabold tracking-tight leading-[1.1] text-white">
            The modern operating system for{" "}
            <span className="bg-gradient-to-r from-violet-300 via-sky-300 to-teal-300 bg-clip-text text-transparent">
              global teams
            </span>
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-indigo-100/80">
            Unify employee records, attendance, leave approvals, shifts, holidays,
            and HR documents in one fast, colorful workspace built for distributed companies.
          </p>

          {/* Glass Preview Cards */}
          <div className="mt-9 grid max-w-xl grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl shadow-2xl animate-float-slow">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white">
                  <Users className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  +18% MoM
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-white">1,248</p>
              <p className="text-xs text-indigo-200/80">Active team members</p>
              <div className="mt-3 flex items-end gap-1.5 h-8">
                {[38, 52, 46, 65, 58, 78, 92].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-sm bg-gradient-to-t from-violet-500/40 to-sky-300/90"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl shadow-2xl translate-y-5">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 text-white">
                  <CalendarCheck2 className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                  Today
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-white">96.4%</p>
              <p className="text-xs text-indigo-200/80">Attendance rate</p>
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-teal-300 to-emerald-400" />
                </div>
                <div className="flex items-center justify-between text-[10px] text-indigo-200/80">
                  <span className="inline-flex items-center gap-1">
                    <Globe2 className="h-3 w-3" /> 14 countries
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="h-3 w-3" /> 4 shifts
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Strip */}
        <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-indigo-200/80">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Row-Level Security with Postgres
          </span>
          <span className="inline-flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-sky-300" />
            Real-time HR Analytics
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-4 w-4 text-violet-300" />
            Multi-timezone & Multi-tenant
          </span>
        </div>
      </aside>

      {/* Right Auth Form Column */}
      <main className="relative flex lg:col-span-6 xl:col-span-5 flex-col justify-between bg-[#fafbfe] p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute inset-0 bg-dot-slate opacity-30" />

        {/* Mobile brand */}
        <div className="relative z-10 flex items-center justify-between lg:justify-end">
          <Link href="/login" className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-teal-500 text-white shadow-sm">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <span className="text-base font-bold text-slate-900">PeopleFlow</span>
          </Link>
          <span className="text-xs font-medium text-slate-500">
            Secure Workspace Access
          </span>
        </div>

        <div className="relative z-10 mx-auto my-auto w-full max-w-[410px] py-8">
          <div className="rounded-3xl border border-slate-200/85 bg-white p-7 sm:p-8 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_20px_50px_-24px_rgba(79,70,229,0.18)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
              <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
            </div>
            {children}
          </div>
          <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
        </div>

        <p className="relative z-10 text-center text-[11px] text-slate-400">
          © {new Date().getFullYear()} PeopleFlow · People First. Work Smarter.
        </p>
      </main>
    </div>
  );
}
