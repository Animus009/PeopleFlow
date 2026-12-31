"use client";

import React from "react";
import { Briefcase, ShieldCheck, Lock, CheckCircle2, Clock3, FileText } from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import { useRole } from "@/context/RoleContext";
import { ROLE_DEFINITIONS } from "@/lib/rbac";

export default function OperationsPage() {
  const { operationsTasks, toggleOpsTaskStatus, auditLogs, logAudit } = useRole();

  const openCount = operationsTasks.filter((t) => t.status === "Open").length;
  const reviewCount = operationsTasks.filter((t) => t.status === "In Review").length;
  const doneCount = operationsTasks.filter((t) => t.status === "Completed").length;

  const handleToggle = (id: string, title: string) => {
    toggleOpsTaskStatus(id);
    logAudit("Updated HR Operations workflow status", "hr_operations", title, "info");
  };

  return (
    <RoleGuard
      allowedRoles={["company_owner", "hr_admin"]}
      requiresHrOperations={true}
      requiredResource="hr_operations"
      requiredAction="view"
      title="HR Operations Specialist Workspace"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="HR Operations Specialist Workspace"
          description="Permission-controlled operational workflows for compliance, payroll preparation, and restricted HR records."
          badge={<Badge variant="purple" dot>hr_operations Granted</Badge>}
          actions={<VideoGuideButton videoId="hr-operations" />}
        />

        <div className="flex items-start gap-3 rounded-2xl border border-fuchsia-200/80 bg-gradient-to-r from-fuchsia-50 to-violet-50/70 px-4 py-3.5 text-xs text-fuchsia-950">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-600" />
          <div>
            <p className="font-bold">Protected Specialist Boundary</p>
            <p className="mt-0.5 leading-relaxed text-fuchsia-900/85">
              Access to compensation, tax identifiers, and banking fields in{" "}
              <code className="font-mono text-[11px]">employee_sensitive_profiles</code> is enforced
              by Postgres RLS (<code className="font-mono text-[11px]">private.has_hr_operations()</code>).
              Every sensitive access is recorded in the immutable audit log.
            </p>
          </div>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Open Operations Tasks"
            value={openCount}
            icon={<Briefcase className="h-5 w-5" />}
            accent="purple"
            sublabel="Pending action"
          />
          <StatCard
            label="In Compliance Review"
            value={reviewCount}
            icon={<Clock3 className="h-5 w-5" />}
            accent="amber"
            sublabel="Dual sign-off"
          />
          <StatCard
            label="Completed Cycles"
            value={doneCount}
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
            sublabel="Verified & logged"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader
              title="Operations Checklists"
              description="Click any status pill to advance the workflow (audited)"
              action={<FileText className="h-4 w-4 text-slate-400" />}
            />
            <ul className="space-y-3">
              {operationsTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/75 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                      {task.sensitive && (
                        <Badge variant="coral">
                          <Lock className="h-2.5 w-2.5" /> Restricted
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {task.category} · Owner: {task.owner} · Due {task.dueDate}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggle(task.id, task.title)}
                    className="cursor-pointer"
                    title="Click to cycle status"
                  >
                    <Badge
                      variant={
                        task.status === "Completed"
                          ? "emerald"
                          : task.status === "In Review"
                            ? "amber"
                            : "blue"
                      }
                      dot
                    >
                      {task.status}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader
              title="Audit Trail (Immutable)"
              description="Recent permission & sensitive operations events"
              action={<ShieldCheck className="h-4 w-4 text-emerald-600" />}
            />
            <ul className="space-y-2.5 text-xs">
              {auditLogs.slice(0, 6).map((log) => (
                <li key={log.id} className="rounded-xl bg-slate-50/80 border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">{log.action}</p>
                    <Badge
                      variant={
                        log.severity === "critical"
                          ? "coral"
                          : log.severity === "warning"
                            ? "amber"
                            : "neutral"
                      }
                    >
                      {log.severity}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {log.actorName} ({ROLE_DEFINITIONS[log.actorRole].shortLabel}) → {log.target}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </RoleGuard>
  );
}
