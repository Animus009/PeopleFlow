"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { Badge } from "@/components/ui/Badge";

const SEGMENT_LABELS: Record<string, string> = {
  "super-admin": "Super Admin",
  "technical-team": "Technical Team",
  company: "Company",
  hr: "HR Admin",
  manager: "Manager",
  employee: "Employee",
  dashboard: "Dashboard",
  operations: "HR Operations",
  onboarding: "Onboarding",
  employees: "Employees",
  departments: "Departments",
  attendance: "Attendance",
  leave: "Leave Management",
  shifts: "Shifts",
  holidays: "Holidays",
  documents: "Documents",
  guide: "Guide & FAQ",
  settings: "Settings",
};

const NON_ROUTABLE_SEGMENTS = new Set(["company", "hr", "manager", "employee"]);

export function Breadcrumbs() {
  const pathname = usePathname();
  const { roleInfo } = useRole();

  if (pathname === "/" || pathname === "/login" || pathname === "/signup") return null;

  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link
            href={roleInfo.homeRoute}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-slate-200/60 hover:text-slate-900 transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{roleInfo.shortLabel}</span>
          </Link>
        </li>
        {segments.map((seg, idx) => {
          const href = "/" + segments.slice(0, idx + 1).join("/");
          const isLast = idx === segments.length - 1;
          const label = SEGMENT_LABELS[seg] || (seg.startsWith("emp-") ? "Profile" : seg);

          return (
            <li key={href} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
              {isLast || NON_ROUTABLE_SEGMENTS.has(seg) ? (
                <span className={isLast ? "font-semibold text-slate-900 capitalize" : "text-slate-500 capitalize"}>
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  className="hover:text-slate-900 transition-colors capitalize"
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <Badge variant={roleInfo.accent} dot>
        {roleInfo.label} View
      </Badge>
    </nav>
  );
}
