"use client";

import React from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2, MapPin, Users } from "lucide-react";
import type { Employee } from "@/types";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, getEmployeeStatusVariant } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export function EmployeeTable({
  employees,
  onEdit,
  onDelete,
  onAddNew,
  hasFilters,
  onClearFilters,
}: {
  employees: Employee[];
  onEdit: (emp: Employee) => void;
  onDelete: (emp: Employee) => void;
  onAddNew: () => void;
  hasFilters: boolean;
  onClearFilters: () => void;
}) {
  const { store } = usePeopleFlow();

  if (employees.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-5 w-5" />}
        title={hasFilters ? "No matching employees" : "No employees yet"}
        description={
          hasFilters
            ? "Try adjusting your search query or department/status filters."
            : "Add your first employee to start building your PeopleFlow directory."
        }
        action={
          hasFilters ? (
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters
            </Button>
          ) : (
            <Button onClick={onAddNew}>Add Employee</Button>
          )
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="py-3 pl-5 pr-3">Employee</th>
            <th className="px-3 py-3">ID</th>
            <th className="px-3 py-3">Department</th>
            <th className="px-3 py-3">Location</th>
            <th className="px-3 py-3">Type</th>
            <th className="px-3 py-3">Joined</th>
            <th className="px-3 py-3">Status</th>
            <th className="py-3 pl-3 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {employees.map((emp) => {
            const dept = store.departments.find((d) => d.id === emp.departmentId);
            return (
              <tr
                key={emp.id}
                className="group hover:bg-violet-50/30 transition-colors"
              >
                <td className="py-3.5 pl-5 pr-3">
                  <Link href={`/employees/${emp.id}`} className="flex items-center gap-3 min-w-0">
                    <Avatar
                      firstName={emp.firstName}
                      lastName={emp.lastName}
                      gradient={emp.avatarColor}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900 group-hover:text-violet-700 transition-colors">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {emp.jobTitle} · {emp.email}
                      </p>
                    </div>
                  </Link>
                </td>
                <td className="px-3 py-3.5">
                  <span className="font-mono text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    {emp.employeeId}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  {dept ? (
                    <Badge variant={dept.accent}>{dept.name}</Badge>
                  ) : (
                    <span className="text-xs text-slate-400">Unassigned</span>
                  )}
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-700">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <div className="truncate">
                      <p className="font-medium truncate">{emp.workLocation}</p>
                      <p className="text-[11px] text-slate-400">{emp.country}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-xs text-slate-600">{emp.employmentType}</td>
                <td className="px-3 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                  {formatDate(emp.joiningDate, store.settings.dateFormat)}
                </td>
                <td className="px-3 py-3.5">
                  <Badge variant={getEmployeeStatusVariant(emp.status)} dot>
                    {emp.status}
                  </Badge>
                </td>
                <td className="py-3.5 pl-3 pr-5">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/employees/${emp.id}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-600 transition-colors"
                      title="View profile"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => onEdit(emp)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                      title="Edit employee"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(emp)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Delete employee"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
