"use client";

import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
  LayoutDashboard,
  CalendarCheck2,
  CalendarOff,
  Clock3,
  FolderOpen,
  Sparkles,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Chapter {
  id: string;
  title: string;
  tag: string;
  durationSec: number;
  caption: string;
  description: string;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: string[];
  visual: React.ReactNode;
}

const CHAPTERS: Chapter[] = [
  {
    id: "dashboard",
    title: "Your Admin Dashboard",
    tag: "01 · Overview",
    durationSec: 6,
    caption: "See your entire global workforce at a single glance — live KPIs, growth charts, attendance, and approvals.",
    description:
      "The Dashboard is command central: track total headcount, active employees, people on leave, and today's attendance rate, plus approve pending leaves directly from your home screen.",
    gradient: "from-violet-600 via-indigo-600 to-blue-600",
    icon: LayoutDashboard,
    highlights: ["Live KPI stat cards", "3 interactive Recharts analytics", "1-click leave approvals"],
    visual: (
      <div className="w-full max-w-md space-y-3 animate-fade-in">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Total Team", val: "14", color: "from-violet-500 to-indigo-500" },
            { label: "Attendance", val: "96%", color: "from-teal-500 to-emerald-500" },
            { label: "On Leave", val: "2", color: "from-rose-500 to-orange-400" },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
              <div className={cn("h-1.5 w-8 rounded-full bg-gradient-to-r mb-2", k.color)} />
              <p className="text-lg font-extrabold text-white tabular-nums">{k.val}</p>
              <p className="text-[10px] text-indigo-100/80">{k.label}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-[11px] text-indigo-100 mb-2">
            <span className="font-semibold">Employee Growth</span>
            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
              <TrendingUp className="h-3 w-3" /> +14%
            </span>
          </div>
          <div className="flex items-end gap-2 h-14">
            {[35, 48, 52, 68, 76, 94].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-md bg-gradient-to-t from-violet-400/50 to-sky-300 transition-all duration-500"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "employees",
    title: "Employees & Departments",
    tag: "02 · Directory",
    durationSec: 6,
    caption: "Add, search, filter, edit, inspect full profiles, export CSVs, and group teams into departments.",
    description:
      "Every employee record tracks contact info, role, department, location, joining date, shift, and employment status — with instant search and validated forms.",
    gradient: "from-blue-600 via-indigo-600 to-cyan-500",
    icon: Users,
    highlights: ["Search & multi-filter table", "Rich employee profile pages", "Instant CSV export"],
    visual: (
      <div className="w-full max-w-md space-y-2.5 animate-fade-in">
        {[
          { name: "Aarav Mehta", role: "VP of Engineering · Bengaluru", dept: "ENG", bg: "bg-violet-400/30" },
          { name: "Clara Lindqvist", role: "Head of Design · London", dept: "PRD", bg: "bg-sky-400/30" },
          { name: "Maya Chen", role: "Director of People · Singapore", dept: "HR", bg: "bg-teal-400/30" },
        ].map((p) => (
          <div
            key={p.name}
            className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold text-white">
                {p.name.split(" ").map((w) => w[0]).join("")}
              </div>
              <div>
                <p className="text-xs font-bold text-white">{p.name}</p>
                <p className="text-[10px] text-indigo-100/80">{p.role}</p>
              </div>
            </div>
            <span className={cn("rounded-md px-2 py-0.5 text-[10px] font-bold text-white", p.bg)}>
              {p.dept}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "attendance",
    title: "Attendance Tracking",
    tag: "03 · Daily Ops",
    durationSec: 6,
    caption: "Monitor Present, Late, Absent, and On Leave statuses with daily logs and full historical analytics.",
    description:
      "Switch smoothly between Daily Check-Ins and Full History, filter by arrival status, log entries manually, and track office, remote, or hybrid work modes.",
    gradient: "from-teal-600 via-emerald-600 to-cyan-600",
    icon: CalendarCheck2,
    highlights: ["Present / Late / Absent tabs", "Daily vs. Full History", "Stacked bar analytics"],
    visual: (
      <div className="w-full max-w-md rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md space-y-3 animate-fade-in">
        <div className="flex items-center justify-between text-xs text-white font-semibold">
          <span>Today&apos;s Check-ins</span>
          <span className="rounded-full bg-emerald-400/25 px-2 py-0.5 text-[10px] text-emerald-200">
            100% Tracked
          </span>
        </div>
        {[
          { label: "Present", pct: 68, color: "bg-emerald-400" },
          { label: "Late Arrival", pct: 18, color: "bg-amber-400" },
          { label: "On Leave", pct: 14, color: "bg-violet-300" },
        ].map((b) => (
          <div key={b.label} className="space-y-1">
            <div className="flex justify-between text-[10px] text-indigo-100">
              <span>{b.label}</span>
              <span className="font-bold">{b.pct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
              <div className={cn("h-full rounded-full transition-all duration-700", b.color)} style={{ width: `${b.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "leave",
    title: "Leave Management",
    tag: "04 · Approvals",
    durationSec: 6,
    caption: "Submit leave requests with automatic day counts, customize policies, and approve or reject in one click.",
    description:
      "Every approved leave automatically updates the employee's status on the dashboard and logs an entry in Recent Activity for full transparency.",
    gradient: "from-rose-600 via-pink-600 to-orange-500",
    icon: CalendarOff,
    highlights: ["1-click Approve & Reject", "Auto day calculation", "Custom paid/unpaid policies"],
    visual: (
      <div className="w-full max-w-md space-y-2.5 animate-fade-in">
        {[
          { name: "Amara Okafor", type: "Annual · 5 days", status: "Approved", cls: "bg-emerald-400/25 text-emerald-200" },
          { name: "Ethan Nguyen", type: "Personal · 1 day", status: "Pending", cls: "bg-amber-400/25 text-amber-200" },
          { name: "Kenji Takahashi", type: "Sick · 2 days", status: "Pending", cls: "bg-amber-400/25 text-amber-200" },
        ].map((r) => (
          <div
            key={r.name}
            className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md"
          >
            <div>
              <p className="text-xs font-bold text-white">{r.name}</p>
              <p className="text-[10px] text-rose-100/85">{r.type}</p>
            </div>
            <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold", r.cls)}>
              {r.status}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "ops",
    title: "Shifts, Holidays & Docs",
    tag: "05 · Global Ops",
    durationSec: 6,
    caption: "Coordinate regional shift schedules, global holiday calendars, and your HR document vault in one place.",
    description:
      "Assign employees across Americas, EMEA, and APAC shifts, filter company and public holidays by country, and preview or download document summaries.",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    icon: Clock3,
    highlights: ["Multi-timezone shifts", "Global holiday filters", "HR document vault"],
    visual: (
      <div className="w-full max-w-md grid grid-cols-2 gap-2.5 animate-fade-in">
        <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
          <Clock3 className="h-5 w-5 text-amber-200 mb-2" />
          <p className="text-xs font-bold text-white">4 Global Shifts</p>
          <p className="text-[10px] text-amber-100/85 mt-0.5">AMER · EMEA · APAC · SUP</p>
        </div>
        <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
          <FolderOpen className="h-5 w-5 text-sky-200 mb-2" />
          <p className="text-xs font-bold text-white">6 HR Documents</p>
          <p className="text-[10px] text-amber-100/85 mt-0.5">Handbooks · Policies · Tax</p>
        </div>
        <div className="col-span-2 rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-white">Upcoming Recharge Day</p>
            <p className="text-[10px] text-amber-100/85">Company-wide paid wellness holiday</p>
          </div>
          <CheckCircle2 className="h-5 w-5 text-emerald-300" />
        </div>
      </div>
    ),
  },
  {
    id: "assistant",
    title: "Meet the PeopleFlow Team",
    tag: "06 · Auto Mode",
    durationSec: 6,
    caption: "Stuck anywhere? Open the PeopleFlow Team button in the bottom-right corner and type what you need!",
    description:
      "Turn on Auto Mode and type natural commands like \"Add employee Alex Rivera as Designer in Engineering\", \"Approve all pending leaves\", or \"Go to attendance\" — the PeopleFlow Team handles it right in your workspace.",
    gradient: "from-indigo-600 via-purple-600 to-fuchsia-600",
    icon: Sparkles,
    highlights: ["Always-on bottom-right helper", "Auto Mode executes real actions", "Logged as PeopleFlow Team"],
    visual: (
      <div className="w-full max-w-md space-y-2.5 animate-fade-in">
        <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-white/20 px-3.5 py-2 text-xs text-white backdrop-blur-md">
          Approve all pending leave requests
        </div>
        <div className="mr-auto max-w-[90%] rounded-2xl rounded-bl-sm border border-white/20 bg-slate-950/45 px-3.5 py-2.5 text-xs text-indigo-100 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-300 mb-1">
            <Sparkles className="h-3 w-3" /> PeopleFlow Team · Auto Mode
          </div>
          Done! We approved 3 pending leave requests and updated your activity timeline.
        </div>
      </div>
    ),
  },
];

export function ExplainerPlayer({
  autoPlay = true,
  compact = false,
  onComplete,
}: {
  autoPlay?: boolean;
  compact?: boolean;
  onComplete?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0);

  const chapter = CHAPTERS[index];
  const Icon = chapter.icon;

  useEffect(() => {
    if (!playing) return;
    const stepMs = 100;
    const increment = (stepMs / (chapter.durationSec * 1000)) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          if (index < CHAPTERS.length - 1) {
            setIndex((i) => i + 1);
            return 0;
          } else {
            setPlaying(false);
            onComplete?.();
            return 100;
          }
        }
        return prev + increment;
      });
    }, stepMs);

    return () => clearInterval(timer);
  }, [playing, index, chapter.durationSec, onComplete]);

  const goTo = (nextIdx: number) => {
    setIndex(Math.max(0, Math.min(CHAPTERS.length - 1, nextIdx)));
    setProgress(0);
  };

  const handleRestart = () => {
    setIndex(0);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 text-white shadow-2xl shadow-slate-900/20">
      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
          <span className="ml-2 text-[11px] font-medium text-slate-300">
            PeopleFlow Product Walkthrough
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200">
          <span className={cn("h-1.5 w-1.5 rounded-full", playing ? "bg-emerald-400 animate-pulse" : "bg-slate-400")} />
          {index + 1} / {CHAPTERS.length}
        </span>
      </div>

      {/* Main Animated Stage */}
      <div
        className={cn(
          "relative overflow-hidden bg-gradient-to-br transition-all duration-500 px-6 sm:px-8",
          chapter.gradient,
          compact ? "py-7" : "py-10"
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-30" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
              <Icon className="h-3 w-3" />
              {chapter.tag}
            </span>
            <h3 className={cn("font-display font-extrabold tracking-tight text-white", compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl")}>
              {chapter.title}
            </h3>
            <p className="text-sm leading-relaxed text-white/90">{chapter.description}</p>
            <ul className="flex flex-wrap gap-2 pt-1">
              {chapter.highlights.map((h) => (
                <li
                  key={h}
                  className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center">
            {chapter.visual}
          </div>
        </div>

        {/* Subtitles / Caption Bar */}
        <div className="relative z-10 mt-6 rounded-xl bg-black/35 px-4 py-2 text-center text-xs text-white/95 backdrop-blur-md">
          {chapter.caption}
        </div>
      </div>

      {/* Controls & Progress Timeline */}
      <div className="bg-slate-900 px-4 py-3 space-y-3">
        {/* Segmented Progress Bars */}
        <div className="grid grid-cols-6 gap-1.5">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => goTo(i)}
              aria-label={`Jump to chapter ${i + 1}: ${c.title}`}
              className="group h-1.5 w-full overflow-hidden rounded-full bg-white/15 cursor-pointer"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-teal-300 transition-all duration-100"
                style={{
                  width: i < index ? "100%" : i === index ? `${progress}%` : "0%",
                }}
              />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              aria-label="Previous chapter"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => goTo(index + 1)}
              disabled={index === CHAPTERS.length - 1}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              aria-label="Next chapter"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={handleRestart}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>
          </div>

          <p className="text-[11px] text-slate-400">
            Interactive animated walkthrough · No external video buffering
          </p>
        </div>
      </div>
    </div>
  );
}
