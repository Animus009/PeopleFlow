"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Search,
  Sparkles,
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck2,
  CalendarOff,
  Clock3,
  Sun,
  FolderOpen,
  Settings,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ExplainerPlayer } from "@/components/guide/ExplainerPlayer";
import { useToast } from "@/context/ToastContext";

const ADMIN_MODULES = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    color: "bg-violet-50 text-violet-600 border-violet-200/70",
    desc: "Command center showing Total Employees, Active count, On Leave, Attendance Rate, Growth/Attendance/Team Distribution charts, Pending Leaves, Recent Activity, and Upcoming Birthdays.",
  },
  {
    name: "Employees",
    href: "/employees",
    icon: Users,
    color: "bg-blue-50 text-blue-600 border-blue-200/70",
    desc: "Full workforce directory with search, department/status filters, CSV export, validated Add/Edit forms, profile pages, and delete confirmation.",
  },
  {
    name: "Departments",
    href: "/departments",
    icon: Building2,
    color: "bg-teal-50 text-teal-600 border-teal-200/70",
    desc: "Create, edit, and delete company departments with lead names, office locations, accent colors, and live employee counts.",
  },
  {
    name: "Attendance",
    href: "/attendance",
    icon: CalendarCheck2,
    color: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
    desc: "Track Present, Late, Absent, and On Leave records across Daily and Full History views with stacked bar analytics.",
  },
  {
    name: "Leave Management",
    href: "/leave",
    icon: CalendarOff,
    color: "bg-rose-50 text-rose-600 border-rose-200/70",
    desc: "Review time-off applications with 1-click Approve/Reject, automatic duration calculation, and customizable paid/unpaid policies.",
  },
  {
    name: "Shifts",
    href: "/shifts",
    icon: Clock3,
    color: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
    desc: "Manage regional working schedules, breaks, grace periods, working days, and reassign employees quickly.",
  },
  {
    name: "Holidays",
    href: "/holidays",
    icon: Sun,
    color: "bg-amber-50 text-amber-600 border-amber-200/70",
    desc: "Maintain public, company-wide, and optional holiday calendars filtered by country and type.",
  },
  {
    name: "Documents",
    href: "/documents",
    icon: FolderOpen,
    color: "bg-sky-50 text-sky-600 border-sky-200/70",
    desc: "Store HR policy, contract, handbook, and onboarding document records with category filters, preview modal, and summary downloads.",
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    color: "bg-slate-100 text-slate-700 border-slate-200",
    desc: "Update company branding, timezone, date format, notification switches, export JSON backups, or reset demo data.",
  },
];

const FAQS = [
  {
    q: "Is PeopleFlow completely free to use?",
    a: "Yes! Anyone can open PeopleFlow, click \"Enter Free Workspace — No Sign-Up\", and use every single HRMS module for free right inside their browser with no payment or credit card required.",
  },
  {
    q: "Why do visitors land on the Login screen first?",
    a: "PeopleFlow opens on the Login screen so every user gets a clean, professional SaaS entry experience. In free public mode, clicking \"Enter Free Workspace\" sets a browser cookie and opens the full dashboard immediately. If you connect Supabase Auth credentials in Vercel, real email/password accounts are enforced automatically.",
  },
  {
    q: "Where is my data saved? Can other visitors see it?",
    a: "In free public mode, every change you make (employees, leaves, attendance, settings, documents) is stored privately inside your own browser's localStorage. Other visitors never see your edits. You can export a JSON backup or reset demo data anytime in Settings.",
  },
  {
    q: "What is the PeopleFlow Team assistant in the bottom-right corner?",
    a: "The PeopleFlow Team assistant is a built-in smart helper with Auto Mode. If you get stuck or want something done fast, just open it and type a command like \"Add employee Sarah Kim as Designer in Engineering\", \"Approve all pending leaves\", \"Create department Marketing\", or \"Open attendance\". In Auto Mode it performs the action immediately and records \"PeopleFlow Team\" in Recent Activity.",
  },
  {
    q: "What is the difference between Auto Mode ON and OFF?",
    a: "When Auto Mode is ON, the PeopleFlow Team executes your request immediately (creating records, approving leaves, navigating to pages). When Auto Mode is OFF, it shows you a safe preview with a confirmation button before changing anything.",
  },
  {
    q: "Can I replay the welcome walkthrough video anytime?",
    a: "Yes! The full interactive walkthrough player lives right at the top of this page. You can pause, jump between chapters, or replay it whenever you like — or click \"Show First-Time Tour Again\" below.",
  },
  {
    q: "How do I export my employee list or back up everything?",
    a: "Go to Employees and click \"Export CSV\" to download a spreadsheet of your filtered employees. For a complete snapshot of all 9 modules, go to Settings and click \"Export Demo Data (JSON)\".",
  },
  {
    q: "How do I deploy my own version with a cloud Postgres database?",
    a: "Fork or import the repository on Vercel, create a free Supabase project, run the SQL migration included in supabase/migrations/, and add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel Environment Variables.",
  },
];

export default function GuidePage() {
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredFaqs = FAQS.filter(
    (item) =>
      !search.trim() ||
      item.q.toLowerCase().includes(search.toLowerCase()) ||
      item.a.toLowerCase().includes(search.toLowerCase())
  );

  const handleResetTour = () => {
    try {
      window.localStorage.removeItem("pf_welcome_seen_v1");
      window.dispatchEvent(new Event("pf-welcome-change"));
      showToast("Tour reopened", "info", "Showing the first-time walkthrough modal.");
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Guide, Walkthrough & FAQ"
        description="Learn how the Admin Dashboard works, watch the interactive walkthrough, and get quick answers."
        badge={<Badge variant="purple" dot>Start Here</Badge>}
        actions={
          <Button variant="secondary" onClick={handleResetTour}>
            <RotateCcw className="h-4 w-4" />
            Show Welcome Popup
          </Button>
        }
      />

      {/* Interactive Video-Style Walkthrough */}
      <ExplainerPlayer autoPlay={false} />

      {/* Admin Dashboard Module Guide */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900 tracking-tight">
            Admin Dashboard — Everything Included
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Jump into any of the 9 modules below or ask the{" "}
            <strong className="text-violet-700">PeopleFlow Team</strong> assistant in the bottom-right corner to navigate and act for you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ADMIN_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Card key={mod.name} interactive className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${mod.color}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{mod.name}</h3>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{mod.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Link
                    href={mod.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700"
                  >
                    Open {mod.name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Team Assistant Tip Card */}
      <Card className="bg-gradient-to-br from-violet-50 via-indigo-50/70 to-blue-50/70 border-violet-200/80">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Try the built-in PeopleFlow Team Assistant (Auto Mode)
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 max-w-2xl">
                Click the purple <strong>PeopleFlow Team</strong> bubble in the bottom-right corner and try typing:{" "}
                <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-mono text-violet-700">
                  Add employee Alex Rivera as Designer in Engineering
                </code>{" "}
                or{" "}
                <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-mono text-violet-700">
                  Approve all pending leaves
                </code>.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* FAQ Section */}
      <Card>
        <CardHeader
          title="Frequently Asked Questions"
          description="Quick answers about free access, privacy, features, and automation"
          action={
            <div className="w-56 hidden sm:block">
              <Input
                leftIcon={<Search className="h-3.5 w-3.5" />}
                placeholder="Search FAQ..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8.5 text-xs"
              />
            </div>
          }
        />
        <div className="sm:hidden mb-3">
          <Input
            leftIcon={<Search className="h-3.5 w-3.5" />}
            placeholder="Search FAQ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 text-xs"
          />
        </div>

        <div className="divide-y divide-slate-100">
          {filteredFaqs.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No FAQ items match &ldquo;{search}&rdquo;.
            </p>
          ) : (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.q} className="py-3.5 first:pt-1 last:pb-1">
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-violet-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 pr-6 text-xs leading-relaxed text-slate-600 animate-fade-in">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
