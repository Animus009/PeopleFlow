"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Cake } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { getUpcomingBirthdayInfo } from "@/lib/utils";

export function UpcomingBirthdays() {
  const { store } = usePeopleFlow();

  const birthdays = useMemo(() => {
    return store.employees
      .filter((e) => e.status !== "Terminated" && e.dateOfBirth)
      .map((emp) => ({
        emp,
        info: getUpcomingBirthdayInfo(emp.dateOfBirth),
      }))
      .filter((x): x is { emp: typeof x.emp; info: NonNullable<typeof x.info> } => Boolean(x.info))
      .sort((a, b) => a.info.daysUntil - b.info.daysUntil)
      .slice(0, 5);
  }, [store.employees]);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Upcoming Birthdays"
        description="Celebrate milestones with your global team"
        action={
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
            <Cake className="h-4 w-4" />
          </span>
        }
      />
      {birthdays.length === 0 ? (
        <EmptyState
          icon={<Cake className="h-5 w-5" />}
          title="No birthdays listed"
          description="Add dates of birth to employee profiles to see upcoming celebrations."
          className="py-8"
        />
      ) : (
        <ul className="space-y-3">
          {birthdays.map(({ emp, info }) => {
            const dept = store.departments.find((d) => d.id === emp.departmentId);
            const dateLabel = info.nextDate.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });
            return (
              <li key={emp.id}>
                <Link
                  href={`/employees/${emp.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl p-2 -mx-2 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      firstName={emp.firstName}
                      lastName={emp.lastName}
                      gradient={emp.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {dept?.name || "Unassigned"} · {dateLabel}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={info.daysUntil === 0 ? "coral" : info.daysUntil <= 7 ? "purple" : "neutral"}
                  >
                    {info.label}
                  </Badge>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
