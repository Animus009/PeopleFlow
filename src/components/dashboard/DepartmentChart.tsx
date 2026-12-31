"use client";

import React, { useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { ACCENT_STYLES } from "@/lib/utils";

export function DepartmentChart() {
  const { store } = usePeopleFlow();

  const data = useMemo(() => {
    const total = store.employees.length || 1;
    return store.departments
      .map((dept) => {
        const count = store.employees.filter((e) => e.departmentId === dept.id).length;
        return {
          name: dept.name,
          code: dept.code,
          value: count,
          pct: Math.round((count / total) * 100),
          color: ACCENT_STYLES[dept.accent].hex,
        };
      })
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [store.departments, store.employees]);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Team Distribution"
        description="Headcount share across active departments"
      />
      <div className="relative h-[188px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={80}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.code} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 25px -8px rgba(15,23,42,0.12)",
                fontSize: 12,
              }}
              formatter={(value, name) => [`${value} employee(s)`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-extrabold tabular-nums text-slate-900">
            {store.employees.length}
          </span>
          <span className="text-[11px] font-medium text-slate-400">Members</span>
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {data.slice(0, 5).map((item) => (
          <li key={item.code} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 min-w-0">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate font-medium text-slate-700">{item.name}</span>
            </span>
            <span className="flex items-center gap-2 shrink-0 tabular-nums">
              <span className="font-semibold text-slate-900">{item.value}</span>
              <span className="w-8 text-right text-slate-400">{item.pct}%</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
