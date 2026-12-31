"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowRight, Lock } from "lucide-react";
import type { PermissionAction, PlatformRole, ResourceKey } from "@/types/rbac";
import { ROLE_DEFINITIONS } from "@/lib/rbac";
import { useRole } from "@/context/RoleContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function RoleGuard({
  allowedRoles,
  requiresHrOperations = false,
  requiredResource,
  requiredAction,
  title = "Access Restricted",
  children,
}: {
  allowedRoles: PlatformRole[];
  requiresHrOperations?: boolean;
  requiredResource?: ResourceKey;
  requiredAction?: PermissionAction;
  title?: string;
  children: React.ReactNode;
}) {
  const { role, roleInfo, hasHrOperations, isPlatformStaff, platformRole, can, setRole, toggleHrOperations } = useRole();

  const isTechTeam = platformRole === "technical_team" || role === "technical_team";
  const isSuperAdminOnly = allowedRoles.length === 1 && allowedRoles[0] === "super_admin";
  const platformBypass =
    (!isSuperAdminOnly && isTechTeam) ||
    (isPlatformStaff &&
      !isTechTeam &&
      allowedRoles.includes("super_admin"));
  const roleAllowed = allowedRoles.includes(role) || platformBypass;
  const opsAllowed = platformBypass || !requiresHrOperations || hasHrOperations;
  const resourceAllowed =
    platformBypass || !requiredResource || !requiredAction || can(requiredResource, requiredAction);

  if (roleAllowed && opsAllowed && resourceAllowed) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-2xl py-8 animate-fade-in">
      <Card padding="lg" className="border-rose-200/80">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/80 mb-4">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <Badge variant="coral" dot>
            {title}
          </Badge>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
            You don&apos;t have permission for this workspace
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
            {!roleAllowed ? (
              <>
                Your active role is <strong>{roleInfo.label}</strong>. This route requires{" "}
                <strong>{allowedRoles.map((r) => ROLE_DEFINITIONS[r].label).join(" or ")}</strong>{" "}
                privileges.
              </>
            ) : !opsAllowed ? (
              <>
                <strong>HR Operations</strong> is a permission-controlled specialist workspace. Your
                account currently does not hold the <code className="font-mono">hr_operations</code>{" "}
                grant.
              </>
            ) : (
              <>
                Your role lacks <code className="font-mono">{requiredAction}</code> permission on{" "}
                <code className="font-mono">{requiredResource}</code>.
              </>
            )}
          </p>

          <div className="mt-5 w-full rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-left text-xs text-amber-900">
            <p className="font-semibold flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              Defense-in-Depth Note
            </p>
            <p className="mt-1 leading-relaxed text-amber-800/90">
              This screen is a UI guard for fast UX feedback. Production security is enforced
              server-side and in Postgres via Supabase Row-Level Security (RLS) policies — never by
              hiding buttons or routes alone.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link href={roleInfo.homeRoute}>
              <Button>
                Go to {roleInfo.shortLabel} Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {!roleAllowed && (
              <Button
                variant="secondary"
                onClick={() => setRole(allowedRoles[0])}
              >
                Preview as {ROLE_DEFINITIONS[allowedRoles[0]].label} (Demo)
              </Button>
            )}
            {roleAllowed && !opsAllowed && (
              <Button variant="secondary" onClick={toggleHrOperations}>
                Enable hr_operations (Demo)
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
