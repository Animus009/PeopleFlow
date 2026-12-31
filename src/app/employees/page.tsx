"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Download } from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { Employee } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmployeeTable } from "@/components/employees/EmployeeTable";
import { EmployeeFormModal } from "@/components/employees/EmployeeFormModal";
import { downloadTextFile } from "@/lib/utils";

function EmployeesContent({ initialQuery, initialOpenNew }: { initialQuery: string; initialOpenNew: boolean }) {
  const { store, deleteEmployee } = usePeopleFlow();
  const { showToast } = useToast();

  const [search, setSearch] = useState(initialQuery);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [formOpen, setFormOpen] = useState(initialOpenNew);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.employees.filter((emp) => {
      if (departmentFilter && emp.departmentId !== departmentFilter) return false;
      if (statusFilter && emp.status !== statusFilter) return false;
      if (!q) return true;
      const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        emp.employeeId.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.jobTitle.toLowerCase().includes(q) ||
        emp.country.toLowerCase().includes(q) ||
        emp.workLocation.toLowerCase().includes(q)
      );
    });
  }, [store.employees, search, departmentFilter, statusFilter]);

  const hasFilters = Boolean(search.trim() || departmentFilter || statusFilter);

  const handleExportCSV = () => {
    const headers = [
      "Employee ID",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Job Title",
      "Department",
      "Type",
      "Joining Date",
      "Country",
      "Work Location",
      "Status",
    ];
    const rows = filtered.map((e) => {
      const dept = store.departments.find((d) => d.id === e.departmentId)?.name || "";
      return [
        e.employeeId,
        e.firstName,
        e.lastName,
        e.email,
        e.phone,
        e.jobTitle,
        dept,
        e.employmentType,
        e.joiningDate,
        e.country,
        e.workLocation,
        e.status,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    });
    downloadTextFile("peopleflow-employees-demo.csv", [headers.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
    showToast("CSV exported", "success", `Downloaded ${filtered.length} employee record(s).`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Employees"
        description="Manage your global workforce directory, profiles, and employment records."
        badge={<Badge variant="blue">{store.employees.length} total</Badge>}
        actions={
          <>
            <Button variant="secondary" onClick={handleExportCSV}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              onClick={() => {
                setEditingEmployee(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          </>
        }
      />

      <Card padding="none" className="overflow-hidden">
        {/* Filter bar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <Input
              leftIcon={<Search className="h-4 w-4" />}
              placeholder="Search name, ID, title, email, country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
            <div className="w-full sm:w-44">
              <Select
                aria-label="Filter by department"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                placeholder="All Departments"
                options={store.departments.map((d) => ({ value: d.id, label: d.name }))}
              />
            </div>
            <div className="w-full sm:w-40">
              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                placeholder="All Statuses"
                options={[
                  { value: "Active", label: "Active" },
                  { value: "On Leave", label: "On Leave" },
                  { value: "Probation", label: "Probation" },
                  { value: "Terminated", label: "Terminated" },
                ]}
              />
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setDepartmentFilter("");
                  setStatusFilter("");
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        <EmployeeTable
          employees={filtered}
          hasFilters={hasFilters}
          onClearFilters={() => {
            setSearch("");
            setDepartmentFilter("");
            setStatusFilter("");
          }}
          onAddNew={() => {
            setEditingEmployee(null);
            setFormOpen(true);
          }}
          onEdit={(emp) => {
            setEditingEmployee(emp);
            setFormOpen(true);
          }}
          onDelete={(emp) => setDeletingEmployee(emp)}
        />

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-700">{filtered.length}</strong> of{" "}
            <strong className="text-slate-700">{store.employees.length}</strong> employees
          </span>
          <span>Click any employee name to view full profile</span>
        </div>
      </Card>

      <EmployeeFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEmployee(null);
        }}
        employee={editingEmployee}
      />

      <ConfirmDialog
        open={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={() => {
          if (!deletingEmployee) return;
          deleteEmployee(deletingEmployee.id);
          showToast(
            "Employee deleted",
            "info",
            `${deletingEmployee.firstName} ${deletingEmployee.lastName} was removed.`
          );
        }}
        title="Delete employee?"
        message={
          deletingEmployee
            ? `Are you sure you want to delete ${deletingEmployee.firstName} ${deletingEmployee.lastName} (${deletingEmployee.employeeId})? Their attendance and leave records will also be removed from local demo storage.`
            : ""
        }
        confirmLabel="Delete Employee"
      />
    </div>
  );
}

function EmployeesRouteInner() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const openNew = searchParams.get("action") === "new";
  return <EmployeesContent key={`${q}|${openNew}`} initialQuery={q} initialOpenNew={openNew} />;
}

export default function EmployeesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <EmployeesRouteInner />
    </Suspense>
  );
}
