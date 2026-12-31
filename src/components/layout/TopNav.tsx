"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  Plus,
  Users,
  CalendarOff,
  Building2,
  Settings,
  LogOut,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";

export function TopNav({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { store, isLoaded, currentUser, syncStatus } = usePeopleFlow();
  const displayName = currentUser?.fullName || "Maya Chen";
  const nameParts = displayName.split(/\s+/);
  const firstName = nameParts[0] || "Maya";
  const lastName = nameParts.slice(1).join(" ") || (firstName.slice(1, 2) || "");
  const displayEmail = currentUser?.email || store.settings.supportEmail;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [showNotifs, setShowNotifs] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const pendingLeaves = isLoaded ? store.leaveRequests.filter((r) => r.status === "Pending").length : 0;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) setShowQuickAdd(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/employees?q=${encodeURIComponent(trimmed)}` : "/employees");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/75 bg-white/80 px-4 sm:px-6 backdrop-blur-xl">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onOpenMobile}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Open menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <form onSubmit={handleSearch} className="relative w-full max-w-md hidden sm:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees, roles, or IDs..."
            className="h-9.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/80 pl-10 pr-14 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 shadow-2xs">
            Enter
          </kbd>
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Live status badge */}
        <Link
          href="/settings"
          className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100/80 transition-colors"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {syncStatus === "synced"
            ? "Cloud Synced"
            : syncStatus === "syncing"
              ? "Syncing..."
              : "Free Workspace"}
        </Link>

        {/* Quick add */}
        <div className="relative" ref={quickRef}>
          <button
            onClick={() => setShowQuickAdd((s) => !s)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 hover:from-violet-700 hover:to-blue-700 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Quick Add</span>
          </button>
          {showQuickAdd && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 animate-fade-in">
              <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Create New
              </p>
              <Link
                href="/employees?action=new"
                onClick={() => setShowQuickAdd(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition-colors"
              >
                <Users className="h-4 w-4 text-violet-500" />
                Add Employee
              </Link>
              <Link
                href="/departments?action=new"
                onClick={() => setShowQuickAdd(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
              >
                <Building2 className="h-4 w-4 text-teal-500" />
                Create Department
              </Link>
              <Link
                href="/leave?action=new"
                onClick={() => setShowQuickAdd(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition-colors"
              >
                <CalendarOff className="h-4 w-4 text-rose-500" />
                New Leave Request
              </Link>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs((s) => !s)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {pendingLeaves > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>
          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-xs font-bold text-slate-900">Recent Activity</p>
                {pendingLeaves > 0 && (
                  <Link
                    href="/leave"
                    onClick={() => setShowNotifs(false)}
                    className="text-[11px] font-semibold text-violet-600 hover:text-violet-700"
                  >
                    {pendingLeaves} pending
                  </Link>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {store.activities.slice(0, 6).map((item) => (
                  <div key={item.id} className="px-4 py-3 hover:bg-slate-50/70 transition-colors">
                    <p className="text-xs text-slate-700 leading-snug">
                      <span className="font-semibold text-slate-900">{item.actor}</span>{" "}
                      {item.action}{" "}
                      <span className="font-medium text-slate-900">{item.target}</span>
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile((s) => !s)}
            className="flex items-center gap-2 rounded-xl border border-transparent py-1 pl-1 pr-2 hover:border-slate-200 hover:bg-white transition-all cursor-pointer"
          >
            <Avatar firstName={firstName} lastName={lastName} gradient="from-violet-500 via-indigo-500 to-teal-500" size="sm" />
            <div className="hidden xl:block text-left">
              <p className="text-xs font-semibold text-slate-900 leading-tight">{displayName}</p>
              <p className="text-[10px] text-slate-500 leading-tight">{currentUser ? "Workspace Owner" : "HR Admin"}</p>
            </div>
            <ChevronDown className="hidden xl:block h-3.5 w-3.5 text-slate-400" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 animate-fade-in">
              <div className="border-b border-slate-100 px-3 py-2.5 mb-1">
                <p className="text-xs font-bold text-slate-900">{displayName}</p>
                <p className="text-[11px] text-slate-500 truncate">{displayEmail}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setShowProfile(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                Workspace Settings
              </Link>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
