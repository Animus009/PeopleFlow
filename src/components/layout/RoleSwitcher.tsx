"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { ALL_ROLES, ROLE_DEFINITIONS } from "@/lib/rbac";
import { useRole } from "@/context/RoleContext";
import { cn } from "@/lib/utils";
import type { PlatformRole } from "@/types/rbac";

export function RoleSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { role, setRole, hasHrOperations, toggleHrOperations } = useRole();
  const router = useRouter();

  const handleChange = (nextRole: PlatformRole) => {
    setRole(nextRole);
    router.push(ROLE_DEFINITIONS[nextRole].homeRoute);
  };

  if (collapsed) {
    return (
      <div
        className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 border border-violet-200"
        title={`Demo Role Preview: ${ROLE_DEFINITIONS[role].label}`}
      >
        <ShieldCheck className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200/85 bg-slate-50/80 p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
          <ShieldCheck className="h-3 w-3 text-violet-600" />
          Demo Role Preview
        </span>
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
          DEMO
        </span>
      </div>
      <select
        aria-label="Preview role"
        value={role}
        onChange={(e) => handleChange(e.target.value as PlatformRole)}
        className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/15 cursor-pointer"
      >
        {ALL_ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_DEFINITIONS[r].label}
          </option>
        ))}
      </select>
      {(role === "hr_admin" || role === "company_owner") && (
        <button
          type="button"
          onClick={toggleHrOperations}
          className={cn(
            "flex w-full items-center justify-between rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer",
            hasHrOperations
              ? "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700"
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
          )}
        >
          <span>HR Operations Access</span>
          <span>{hasHrOperations ? "ON" : "OFF"}</span>
        </button>
      )}
    </div>
  );
}
