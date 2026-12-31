"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { formatShortDate } from "@/lib/utils";

export function AttendanceChart() {
  const { store } = usePeopleFlow();

  const data = useMemo(() => {
    const byDate = new Map<
      string,
      { date: string; label: string; Present: number; Late: number; Absent: number; "On Leave": number }
    >();

    store.attendance.forEach((rec) => {
      if (!byDate.has(rec.date)) {
        byDate.set(rec.date, {
          date: rec.date,
          label: formatShortDate(rec.date),
          Present: 0,
          Late: 0,
          Absent: 0,
          "On Leave": 0,
        });
      }
      const bucket = byDate.get(rec.date)!;
      if (rec.status === "Present" || rec.status === "Half Day") bucket.Present += 1;
      else if (rec.status === "Late") bucket.Late += 1;
      else if (rec.status === "Absent") bucket.Absent += 1;
      else if (rec.status === "On Leave") bucket["On Leave"] += 1;
    });

    return Array.from(byDate.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-6);
  }, [store.attendance]);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Attendance Analytics"
        description="Daily check-in breakdown across recent workdays"
      />
      <div className="h-[260px] w-full min-h-[260px]">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              dy={6}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 25px -8px rgba(15,23,42,0.12)",
                fontSize: 12,
              }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 11, paddingTop: 10 }}
            />
            <Bar dataKey="Present" stackId="a" fill="#0d9488" radius={[0, 0, 0, 0]} maxBarSize={36} />
            <Bar dataKey="Late" stackId="a" fill="#f59e0b" maxBarSize={36} />
            <Bar dataKey="On Leave" stackId="a" fill="#7c3aed" maxBarSize={36} />
            <Bar dataKey="Absent" stackId="a" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
