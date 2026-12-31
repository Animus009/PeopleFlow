"use client";

import React from "react";
import Link from "next/link";
import { Check, X, CalendarOff, ArrowRight } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import { formatShortDate } from "@/lib/utils";

export function PendingLeaves() {
  const { store, updateLeaveStatus } = usePeopleFlow();
  const { showToast } = useToast();

  const pending = store.leaveRequests.filter((r) => r.status === "Pending").slice(0, 4);

  const handleAction = (id: string, status: "Approved" | "Rejected", name: string) => {
    updateLeaveStatus(id, status, "Maya Chen");
    showToast(
      `Leave ${status.toLowerCase()}`,
      status === "Approved" ? "success" : "info",
      `${name}'s request has been marked as ${status.toLowerCase()}.`
    );
  };

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Pending Leave Requests"
        description="Review and respond quickly"
        action={
          <Link
            href="/leave"
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {pending.length === 0 ? (
        <EmptyState
          icon={<CalendarOff className="h-5 w-5" />}
          title="All caught up!"
          description="No pending leave requests waiting for review right now."
          className="py-8"
        />
      ) : (
        <ul className="space-y-3">
          {pending.map((req) => {
            const emp = store.employees.find((e) => e.id === req.employeeId);
            const lt = store.leaveTypes.find((t) => t.id === req.leaveTypeId);
            const fullName = emp ? `${emp.firstName} ${emp.lastName}` : "Unknown Employee";

            return (
              <li
                key={req.id}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Avatar
                    firstName={emp?.firstName || "?"}
                    lastName={emp?.lastName || ""}
                    gradient={emp?.avatarColor}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="truncate text-[13px] font-semibold text-slate-900">
                        {fullName}
                      </p>
                      <Badge variant={lt?.accent || "blue"}>{lt?.name || "Leave"}</Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {formatShortDate(req.startDate)}
                      {req.endDate !== req.startDate ? ` – ${formatShortDate(req.endDate)}` : ""} ·{" "}
                      {req.days} day{req.days === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleAction(req.id, "Approved", fullName)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-[11px] font-medium text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                    title="Approve request"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(req.id, "Rejected", fullName)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Reject request"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
