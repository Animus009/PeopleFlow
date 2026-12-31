"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck2,
  CalendarOff,
  Clock3,
  Sun,
  FolderOpen,
  Settings,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  LogIn,
  Shield,
  Briefcase,
  UserCheck,
  User,
  Rocket,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getNavForRole, type NavItemConfig } from "@/lib/rbac";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { RoleSwitcher } from "./RoleSwitcher";

const ICON_MAP: Record<NavItemConfig["iconKey"], React.ComponentType<{ className?: string }>> = {
  shield: Shield,
  building: Building2,
  dashboard: LayoutDashboard,
  users: Users,
  departments: Building2,
  attendance: CalendarCheck2,
  leave: CalendarOff,
  shifts: Clock3,
  holidays: Sun,
  documents: FolderOpen,
  operations: Briefcase,
  manager: UserCheck,
  employee: User,
  onboarding: Rocket,
  guide: BookOpen,
  settings: Settings,
};

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { store, isLoaded } = usePeopleFlow();
  const { role, hasHrOperations, invitations, operationsTasks } = useRole();

  const pendingLeaves = isLoaded
    ? store.leaveRequests.filter((l) => l.status === "Pending").length
    : 0;
  const openOps = isLoaded
    ? operationsTasks.filter((t) => t.status !== "Completed").length
    : 0;
  const pendingInvites = isLoaded
    ? invitations.filter((i) => i.status === "Pending").length
    : 0;

  const navGroups = getNavForRole(role, hasHrOperations);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const getBadge = (key?: NavItemConfig["badgeKey"]) => {
    if (key === "pendingLeaves") return pendingLeaves;
    if (key === "openOps") return openOps;
    if (key === "pendingInvites") return pendingInvites;
    return 0;
  };

  const renderNav = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white/95 backdrop-blur-md border-r border-slate-200/80 shadow-[1px_0_0_rgba(15,23,42,0.02)]">
      {/* Brand header */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-slate-100",
          collapsed && !isMobile ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link href="/" onClick={onCloseMobile} className="flex items-center gap-2.5 min-w-0 group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-teal-500 text-white shadow-md shadow-violet-500/25 transition-transform group-hover:scale-105">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-extrabold tracking-tight text-slate-900">
                People
                <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
                  Flow
                </span>
              </p>
              <p className="truncate text-[10px] font-medium text-slate-400">
                People First. Work Smarter.
              </p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close navigation"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        ) : (
          !collapsed && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {collapsed && !isMobile && (
        <div className="hidden lg:flex justify-center pt-3">
          <button
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                {group.label}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);
                const Icon = ICON_MAP[item.iconKey];
                const badgeCount = getBadge(item.badgeKey);

                return (
                  <li key={`${group.label}-${item.href}-${item.label}`}>
                    <Link
                      href={item.href}
                      onClick={onCloseMobile}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-all duration-150",
                        collapsed && !isMobile && "justify-center px-0",
                        active
                          ? "bg-gradient-to-r from-violet-50/90 via-indigo-50/70 to-transparent text-slate-900 font-semibold ring-1 ring-violet-200/70"
                          : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
                      )}
                    >
                      {active && (!collapsed || isMobile) && (
                        <span
                          className={cn(
                            "absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full",
                            item.rail
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg transition-all",
                          active
                            ? item.color
                            : "text-slate-400 group-hover:text-slate-700 group-hover:bg-white group-hover:shadow-2xs"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {(!collapsed || isMobile) && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {badgeCount > 0 && (
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-1.5 text-[10px] font-bold text-white shadow-xs">
                              {badgeCount}
                            </span>
                          )}
                        </>
                      )}
                      {collapsed && !isMobile && badgeCount > 0 && (
                        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer: Demo Role Switcher + Login Shortcut */}
      <div className="shrink-0 border-t border-slate-100 p-3 space-y-2.5">
        <RoleSwitcher collapsed={collapsed && !isMobile} />
        <Link
          href="/login"
          onClick={onCloseMobile}
          title="Login screen"
          className={cn(
            "flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200 transition-colors",
            collapsed && !isMobile && "justify-center px-0"
          )}
        >
          <LogIn className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Login Screen</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200 ease-out sticky top-0 h-screen",
          collapsed ? "w-[74px]" : "w-[264px]"
        )}
      >
        {renderNav(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-[274px] max-w-[85vw] shadow-2xl">
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
