"use client";

import React, { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { Breadcrumbs } from "./Breadcrumbs";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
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
  const isAuthPage = AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const collapsed = useSyncExternalStore(subscribeCollapsed, getCollapsedSnapshot, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isLoaded, error, clearError } = usePeopleFlow();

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
          <TeamAssistant />
        </>
      )}
    </div>
  );
}
