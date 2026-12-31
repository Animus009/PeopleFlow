"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Eye, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { Breadcrumbs } from "./Breadcrumbs";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { DASHBOARD_AREA_OPTIONS, getDashboardAreaByPath } from "@/lib/rbac";
import { ErrorState } from "@/components/ui/ErrorState";
import { PageLoadingSkeleton } from "@/components/ui/Skeleton";
import { WelcomeTourModal } from "@/components/guide/WelcomeTourModal";
import { TeamAssistant } from "@/components/assistant/TeamAssistant";

const AUTH_ROUTES = ["/login", "/signup"];

function subscribeCollapsed(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("pf-sidebar-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pf-sidebar-change", callback);
  };
}

function getCollapsedSnapshot() {
  try {
    return window.localStorage.getItem("peopleflow_sidebar_collapsed") === "true";
  } catch {
    return false;
  }
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const collapsed = useSyncExternalStore(subscribeCollapsed, getCollapsedSnapshot, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isLoaded, error, clearError } = usePeopleFlow();
  const { inspectedCompany, stopInspectingCompany } = useRole();
  const showInspectBar = Boolean(inspectedCompany) && !pathname.startsWith("/technical-team");
  const currentArea = getDashboardAreaByPath(pathname);

  if (isAuthPage) {
    return <>{children}</>;
  }

  const toggleCollapsed = () => {
    try {
      const next = !getCollapsedSnapshot();
      window.localStorage.setItem("peopleflow_sidebar_collapsed", String(next));
      window.dispatchEvent(new Event("pf-sidebar-change"));
    } catch {
      // ignore storage write failure
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <TopNav onOpenMobile={() => setMobileOpen(true)} />
        {showInspectBar && inspectedCompany && (
          <div className="sticky top-16 z-20 border-b border-cyan-200 bg-gradient-to-r from-cyan-50 via-teal-50 to-indigo-50 px-4 py-2 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1460px] flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-600 px-2.5 py-0.5 font-semibold text-white">
                  <Eye className="h-3 w-3" />
                  Tech Support View
                </span>
                <span className="font-bold text-slate-900 truncate">{inspectedCompany.name}</span>
                <span className="text-slate-500">
                  ({inspectedCompany.isLive ? "Live · Read-only" : "Sample"} · {currentArea.label})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Switch dashboard"
                  value={currentArea.href}
                  onChange={(e) => router.push(e.target.value)}
                  className="h-7 rounded-lg border border-cyan-200 bg-white px-2.5 pr-7 text-xs font-medium text-slate-700 focus:border-cyan-400 focus:outline-none"
                >
                  {DASHBOARD_AREA_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.href}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <Link
                  href={`/technical-team?company=${encodeURIComponent(inspectedCompany.id)}&area=${encodeURIComponent(currentArea.value)}`}
                  className="inline-flex h-7 items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  Flag Problem Here
                </Link>
                <Link
                  href="/technical-team"
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Companies
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    stopInspectingCompany();
                    router.push("/technical-team");
                  }}
                  title="Exit company inspection"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1460px] w-full mx-auto">
          {isLoaded && error && (
            <div className="mb-5">
              <ErrorState
                title="Storage notice"
                message={error}
                onRetry={clearError}
                retryLabel="Dismiss"
              />
            </div>
          )}
          {!isLoaded ? (
            <PageLoadingSkeleton />
          ) : (
            <>
              <Breadcrumbs />
              {children}
            </>
          )}
        </main>
        <footer className="border-t border-slate-200/70 bg-white/55 backdrop-blur-sm px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1460px] flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-[11px] text-slate-400">
            <p>
              <span className="font-semibold text-slate-600">PeopleFlow</span> · People First. Work Smarter.
            </p>
            <p>Free &amp; open HRMS platform · Works right away in your browser</p>
          </div>
        </footer>
      </div>
      {isLoaded && (
        <>
          <WelcomeTourModal />
          {!pathname.startsWith("/technical-team") && <TeamAssistant />}
        </>
      )}
    </div>
  );
}
