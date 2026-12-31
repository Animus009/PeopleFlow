import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "purple" | "blue" | "teal" | "coral" | "amber" | "emerald";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200/80",
  purple: "bg-violet-50 text-violet-700 border-violet-200/80",
  blue: "bg-blue-50 text-blue-700 border-blue-200/80",
  teal: "bg-teal-50 text-teal-700 border-teal-200/80",
  coral: "bg-rose-50 text-rose-700 border-rose-200/80",
  amber: "bg-amber-50 text-amber-700 border-amber-200/80",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

const dotClasses: Record<BadgeVariant, string> = {
  neutral: "bg-slate-400",
  purple: "bg-violet-500",
  blue: "bg-blue-500",
  teal: "bg-teal-500",
  coral: "bg-rose-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
};

export function Badge({
  children,
  variant = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        variantClasses[variant],
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotClasses[variant])} />}
      {children}
    </span>
  );
}

export function getEmployeeStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "Active":
      return "emerald";
    case "On Leave":
      return "amber";
    case "Probation":
      return "blue";
    case "Terminated":
      return "coral";
    default:
      return "neutral";
  }
}

export function getAttendanceStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "Present":
      return "emerald";
    case "Late":
      return "amber";
    case "Absent":
      return "coral";
    case "On Leave":
      return "purple";
    case "Half Day":
      return "blue";
    default:
      return "neutral";
  }
}

export function getLeaveStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "Approved":
      return "emerald";
    case "Pending":
      return "amber";
    case "Rejected":
      return "coral";
    default:
      return "neutral";
  }
}
