"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Users,
  CalendarCheck2,
  ShieldCheck,
  TrendingUp,
  Globe2,
  Clock3,
  Building2,
  CalendarOff,
  FolderOpen,
  Zap,
  Database,
  Lock,
} from "lucide-react";

const FEATURE_SPOTLIGHTS = [
  {
    icon: Users,
    title: "Complete Workforce Directory",
    desc: "Search, filter, inspect full profiles, export CSVs, and organize teams across departments.",
    accent: "from-violet-400 to-indigo-400",
  },
  {
    icon: CalendarCheck2,
    title: "Real-Time Attendance & Shifts",
    desc: "Track daily check-ins, late arrivals, absences, and multi-timezone shift coverage effortlessly.",
    accent: "from-teal-300 to-emerald-400",
  },
  {
    icon: Zap,
    title: "PeopleFlow Team Auto Mode",
    desc: "Type what you need — add employees, approve leaves, or navigate pages automatically.",
    accent: "from-amber-300 to-orange-400",
  },
  {
    icon: Database,
    title: "Private Cloud Storage per Workspace",
    desc: "Every account gets an isolated Postgres workspace protected with Row-Level Security.",
    accent: "from-sky-300 to-blue-400",
  },
];

const MODULE_MARQUEE = [
  { label: "Employee Directory", icon: Users },
  { label: "Departments", icon: Building2 },
  { label: "Attendance Tracking", icon: CalendarCheck2 },
  { label: "Leave Approvals", icon: CalendarOff },
  { label: "Global Shifts", icon: Clock3 },
  { label: "Holiday Calendars", icon: Globe2 },
  { label: "HR Documents", icon: FolderOpen },
  { label: "Postgres RLS Security", icon: Lock },
  { label: "Auto-Mode Assistant", icon: Sparkles },
];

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
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % FEATURE_SPOTLIGHTS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const activeSpotlight = FEATURE_SPOTLIGHTS[spotlightIndex];
  const SpotlightIcon = activeSpotlight.icon;

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Brand Showcase */}
      <aside className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-10 xl:p-12 text-white">
        {/* Animated ambient aurora glows */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-violet-600/40 blur-[110px] animate-aurora" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-blue-500/35 blur-[100px] animate-float-reverse" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-80 w-80 rounded-full bg-teal-400/30 blur-[100px] animate-aurora" />
        <div className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-35" />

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

        {/* Headline, Rotating Feature Spotlight & Animated Dashboard Preview */}
        <div className="relative z-10 my-auto py-8 space-y-7">
          <div>
            <h1 className="max-w-xl text-4xl xl:text-[46px] font-extrabold tracking-tight leading-[1.08] text-white">
              The modern operating system for{" "}
              <span className="bg-gradient-to-r from-violet-300 via-sky-300 to-teal-300 bg-clip-text text-transparent">
                global teams
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-indigo-100/80">
              Unify employee records, attendance, leave approvals, shifts, holidays,
              and HR documents in one fast, colorful workspace with cloud persistence built in.
            </p>
          </div>

          {/* Animated Glass Preview Cards */}
          <div className="grid max-w-xl grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl shadow-2xl animate-float-slow">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white">
                  <Users className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-violet-400/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                  Sample View
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-white">9 Modules</p>
              <p className="text-xs text-indigo-200/80">Integrated HR Suite</p>
              <div className="mt-3 flex items-end gap-1.5 h-9">
                {[38, 52, 46, 65, 58, 78, 94].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-sm bg-gradient-to-t from-violet-500/45 to-sky-300/95 animate-bar-pulse"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 0.18}s`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl shadow-2xl animate-float-reverse">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                  RLS Active
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-white">Cloud Sync</p>
              <p className="text-xs text-indigo-200/80">Saved in Postgres</p>
              <div className="mt-3 space-y-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-teal-300 to-emerald-400" />
                </div>
                <div className="flex items-center justify-between text-[10px] text-indigo-200/80">
                  <span className="inline-flex items-center gap-1">
                    <Globe2 className="h-3 w-3" /> Multi-tenant
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="h-3 w-3" /> 24/7 Access
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Animated Rotating Feature Spotlight */}
          <div
            key={activeSpotlight.title}
            className="max-w-xl rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-md animate-fade-in"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${activeSpotlight.accent} text-slate-950 shadow-md`}
              >
                <SpotlightIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white">{activeSpotlight.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-indigo-100/80">
                  {activeSpotlight.desc}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              {FEATURE_SPOTLIGHTS.map((item, i) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setSpotlightIndex(i)}
                  aria-label={`Show feature: ${item.title}`}
                  className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                    i === spotlightIndex ? "w-8 bg-white" : "w-3 bg-white/25 hover:bg-white/45"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Animated Module Marquee */}
        <div className="relative z-10 overflow-hidden border-t border-white/10 pt-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-slate-950 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-violet-950 to-transparent" />
          <div className="animate-marquee gap-3">
            {[...MODULE_MARQUEE, ...MODULE_MARQUEE].map((item, idx) => {
              const Icon = item.icon;
              return (
                <span
                  key={`${item.label}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/8 px-3 py-1 text-[11px] font-medium text-indigo-100/90 backdrop-blur-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-teal-300" />
                  {item.label}
                </span>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-indigo-200/75">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Supabase Postgres + RLS
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-sky-300" />
              Live HR Analytics
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-violet-300" />
              Multi-timezone Ready
            </span>
          </div>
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 border border-slate-200/80 shadow-2xs">
            <Lock className="h-3 w-3 text-emerald-600" />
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
          © 2026 PeopleFlow · People First. Work Smarter.
        </p>
      </main>
    </div>
  );
}
