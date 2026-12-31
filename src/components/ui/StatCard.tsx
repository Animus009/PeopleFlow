import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AccentColor } from "@/types";

const iconBgMap: Record<AccentColor, string> = {
  purple: "bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/25",
  blue: "bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25",
  teal: "bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/25",
  coral: "bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-lg shadow-rose-500/25",
  amber: "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25",
  emerald: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25",
};

const topBarMap: Record<AccentColor, string> = {
  purple: "from-violet-500 via-purple-500 to-indigo-500",
  blue: "from-blue-500 via-sky-500 to-cyan-400",
  teal: "from-teal-500 via-emerald-500 to-green-400",
  coral: "from-rose-500 via-pink-500 to-orange-400",
  amber: "from-amber-400 via-orange-400 to-yellow-500",
  emerald: "from-emerald-500 via-teal-500 to-cyan-500",
};

const tintMap: Record<AccentColor, string> = {
  purple: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/70",
  blue: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200/70",
  teal: "bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70",
  coral: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/70",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70",
  emerald: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70",
};

const glowMap: Record<AccentColor, string> = {
  purple: "bg-violet-500/10",
  blue: "bg-blue-500/10",
  teal: "bg-teal-500/10",
  coral: "bg-rose-500/10",
  amber: "bg-amber-500/10",
  emerald: "bg-emerald-500/10",
};

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  accent = "purple",
  trend,
  trendDirection = "up",
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: AccentColor;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
}) {
  return (
    <div className="pf-card pf-card-hover group relative overflow-hidden rounded-2xl p-5">
      {/* Crisp gradient accent bar */}
      <div className={cn("absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-90", topBarMap[accent])} />
      {/* Ambient corner tint */}
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl transition-opacity duration-300 opacity-60 group-hover:opacity-100",
          glowMap[accent]
        )}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-slate-500">{label}</p>
          <p className="mt-2 font-display text-[28px] leading-none font-extrabold tracking-tight tabular-nums text-slate-900">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3",
            iconBgMap[accent]
          )}
        >
          {icon}
        </div>
      </div>

      {(trend || sublabel) && (
        <div className="relative mt-4 flex items-center gap-2 pt-3 border-t border-slate-100/90">
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                trendDirection === "up" && "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70",
                trendDirection === "down" && "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/70",
                trendDirection === "neutral" && tintMap[accent]
              )}
            >
              {trendDirection === "up" && <TrendingUp className="h-3 w-3" />}
              {trendDirection === "down" && <TrendingDown className="h-3 w-3" />}
              {trend}
            </span>
          )}
          {sublabel && <span className="text-xs text-slate-500 truncate">{sublabel}</span>}
        </div>
      )}
    </div>
  );
}
