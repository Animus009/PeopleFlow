"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import { EMPLOYEE_GROWTH_BASELINE } from "@/data/seedData";
import { usePeopleFlow } from "@/context/PeopleFlowContext";

export function GrowthChart() {
  const { store } = usePeopleFlow();

  const data = useMemo(() => {
    const total = store.employees.length;
    const baseLast = EMPLOYEE_GROWTH_BASELINE[EMPLOYEE_GROWTH_BASELINE.length - 1].employees;
    const delta = total - baseLast;

    return EMPLOYEE_GROWTH_BASELINE.map((point, idx) => {
      if (idx === EMPLOYEE_GROWTH_BASELINE.length - 1) {
        return {
          ...point,
          employees: total,
          hires: Math.max(0, point.hires + delta),
        };
      }
      return point;
    });
  }, [store.employees.length]);

  const currentMonth = new Date().toLocaleDateString("en-US", { month: "short" });
  const chartData = data.map((d, idx) =>
    idx === data.length - 1 ? { ...d, month: `${currentMonth} (Now)` } : d
  );

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Employee Growth"
        description="6-month global headcount trend (demo baseline + live additions)"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">
            <span className="h-2 w-2 rounded-full bg-violet-600" />
            {store.employees.length} total
          </span>
        }
      />
      <div className="h-[260px] w-full min-h-[260px]">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="pfGrowthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.26} />
                <stop offset="55%" stopColor="#2563eb" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 25px -8px rgba(15,23,42,0.12)",
                fontSize: 12,
              }}
              formatter={(value) => [`${value} employees`, "Headcount"]}
            />
            <Area
              type="monotone"
              dataKey="employees"
              stroke="#6d28d9"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#pfGrowthFill)"
              animationDuration={450}
              activeDot={{ r: 5, fill: "#7c3aed", stroke: "#ffffff", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
