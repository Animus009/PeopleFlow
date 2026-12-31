"use client";

import React from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { ACCENT_STYLES, formatRelativeTime } from "@/lib/utils";
import { Activity } from "lucide-react";

export function RecentActivity() {
  const { store } = usePeopleFlow();
  const items = store.activities.slice(0, 6);

  return (
    <Card className="flex flex-col">
      <CardHeader title="Recent Activity" description="Latest updates across your workspace" />
      {items.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-5 w-5" />}
          title="No recent activity"
          description="Actions like adding employees or approving leaves will appear here."
          className="py-8"
        />
      ) : (
        <ul className="space-y-4">
          {items.map((item, idx) => {
            const accent = ACCENT_STYLES[item.accent];
            return (
              <li key={item.id} className="relative flex items-start gap-3">
                {idx !== items.length - 1 && (
                  <span className="absolute left-[7px] top-5 h-[calc(100%-4px)] w-px bg-slate-200/80" />
                )}
                <span
                  className={`relative z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full ${accent.softBg} flex items-center justify-center ring-4 ring-white`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-snug text-slate-600">
                    <span className="font-semibold text-slate-900">{item.actor}</span>{" "}
                    {item.action}{" "}
                    <span className="font-medium text-slate-900">{item.target}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatRelativeTime(item.timestamp)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
