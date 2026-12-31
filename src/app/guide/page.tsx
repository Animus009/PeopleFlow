"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  Play,
  Volume2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ExplainerPlayer } from "@/components/guide/ExplainerPlayer";
import { VIDEO_LIBRARY, type VideoCourse } from "@/data/videoLibrary";
import { useToast } from "@/context/ToastContext";
import { useRole } from "@/context/RoleContext";
import { ACCENT_STYLES, cn } from "@/lib/utils";

const CATEGORIES: Array<"All" | VideoCourse["category"]> = [
  "All",
  "Overview",
  "Roles",
  "Operations",
  "Security",
];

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
    desc: "Update company branding, timezone, date format, notification switches, export JSON backups, or reset sample data.",
  },
];

const FAQS = [
  {
    q: "How do I turn on voice narration in the walkthrough videos?",
    a: "Click the \"Voice OFF\" button inside the player controls bar to switch it to \"Voice ON\". It uses your browser's built-in speech narration (no external downloads or API fees needed) and supports 1x, 1.25x, and 1.5x speed.",
  },
  {
    q: "Is PeopleFlow completely free to use?",
    a: "Yes! Both Vercel (Hobby plan) and Supabase (Free tier) run at $0 for standard usage, and anyone can sign up and get their own private company workspace with Postgres persistence.",
  },
  {
    q: "How does multi-tenant security protect each company's data?",
    a: "Every company receives a unique workspace_id enforced across all 18 public tables by Supabase Row-Level Security (RLS). Database triggers block changing workspace_id across tenants, and salary/ID fields sit in a restricted table.",
  },
  {
    q: "What is the difference between HR Admin and HR Operations?",
    a: "HR Admin manages general workforce modules. HR Operations (/operations) is a permission-controlled specialist workspace for compliance, payroll locks, and restricted records — accessible only when has_hr_operations is explicitly enabled.",
  },
  {
    q: "What is the PeopleFlow Team assistant in the bottom-right corner?",
    a: "A built-in smart helper with Auto Mode. Type requests like \"Add employee Sarah Kim as Designer in Engineering\", \"Approve all pending leaves\", \"Create department Marketing\", or \"Open attendance\" and watch it complete them right inside your workspace.",
  },
  {
    q: "How do I export my employee list or back up everything?",
    a: "Open Employees and click \"Export CSV\" for a filtered spreadsheet, or visit Settings and click \"Export Workspace Data (JSON)\" for a complete snapshot.",
  },
];

function GuideContent({ initialVideoId }: { initialVideoId: string }) {
  const { showToast } = useToast();
  const { role, hasHrOperations } = useRole();

  const roleVideos = VIDEO_LIBRARY.filter(
    (v) => v.roles.includes(role) && (!v.requiresHrOps || hasHrOperations)
  );
  const defaultId =
    roleVideos.find((v) => v.id === initialVideoId)?.id ||
    roleVideos[0]?.id ||
    VIDEO_LIBRARY[0].id;

  const [selectedId, setSelectedId] = useState(defaultId);
  const [category, setCategory] = useState<"All" | VideoCourse["category"]>("All");
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const selectedCourse =
    roleVideos.find((c) => c.id === selectedId) || roleVideos[0] || VIDEO_LIBRARY[0];

  const filteredVideos = roleVideos.filter(
    (v) => category === "All" || v.category === category
  );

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
        title="Video Library, Guide & FAQ"
        description="Dedicated walkthrough videos tailored to your active role and workspace."
        badge={
          <Badge variant="purple" dot>
            {roleVideos.length} Relevant Videos
          </Badge>
        }
        actions={
          <Button variant="secondary" onClick={handleResetTour}>
            <RotateCcw className="h-4 w-4" />
            Show Welcome Popup
          </Button>
        }
      />

      {/* Active Featured Video Player */}
      <div id="video-player-stage" className="scroll-mt-20">
        <ExplainerPlayer key={selectedCourse.id} course={selectedCourse} autoPlay={false} />
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
          <span className="inline-flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5 text-violet-600" />
            Tip: Turn on <strong className="text-slate-700">Voice ON</strong> inside the player for spoken narration.
          </span>
          <span>
            Now selected: <strong className="text-slate-800">{selectedCourse.title}</strong>
          </span>
        </div>
      </div>

      {/* Filterable Video Library Grid */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 tracking-tight">
              Dedicated Videos ({roleVideos.length})
            </h2>
            <p className="text-sm text-slate-500">
              Click any guide below to load and play it in the main video player above.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  category === cat
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredVideos.map((vid) => {
            const active = vid.id === selectedCourse.id;
            const style = ACCENT_STYLES[vid.accent];
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => {
                  setSelectedId(vid.id);
                  document
                    .getElementById("video-player-stage")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={cn(
                  "group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  active
                    ? "border-violet-400 bg-violet-50/60 ring-2 ring-violet-500/15 shadow-md"
                    : "border-slate-200/85 bg-white hover:border-violet-200 hover:shadow-md"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-transform group-hover:scale-105",
                        active ? "bg-violet-600 text-white border-violet-600" : `${style.softBg} ${style.text} ${style.border}`
                      )}
                    >
                      <Play className="h-4 w-4 ml-0.5" />
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={vid.accent}>{vid.category}</Badge>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                        {vid.durationLabel}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{vid.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {vid.summary}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold">
                  <span className={active ? "text-violet-700" : "text-slate-500"}>
                    {active ? "Loaded in player" : `${vid.scenes.length} chapters`}
                  </span>
                  <span className="inline-flex items-center gap-1 text-violet-600">
                    Watch <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Admin Dashboard Module Guide */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900 tracking-tight">
            Core HRMS Modules
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Jump into any module directly or ask the{" "}
            <strong className="text-violet-700">PeopleFlow Team</strong> assistant in the bottom-right corner.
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

      {/* Assistant Highlight */}
      <Card className="bg-gradient-to-br from-violet-50 via-indigo-50/70 to-blue-50/70 border-violet-200/80">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Try the built-in PeopleFlow Team Assistant (Auto Mode)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 max-w-2xl">
              Open the <strong>PeopleFlow Team</strong> bubble at the bottom right and try:{" "}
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
      </Card>

      {/* FAQ Section */}
      <Card>
        <CardHeader
          title="Frequently Asked Questions"
          description="Answers about video narration, security, roles, backups, and Auto Mode"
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

function GuideRouteInner() {
  const searchParams = useSearchParams();
  const videoId = searchParams.get("video") || "";
  return <GuideContent key={videoId} initialVideoId={videoId} />;
}

export default function GuidePage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <GuideRouteInner />
    </Suspense>
  );
}
