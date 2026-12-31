"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Plus, Building2, Pencil, Trash2, MapPin, Users, ArrowRight } from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { AccentColor, Department } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ACCENT_STYLES } from "@/lib/utils";

const ACCENT_OPTIONS: { value: AccentColor; label: string }[] = [
  { value: "purple", label: "Purple" },
  { value: "blue", label: "Blue" },
  { value: "teal", label: "Teal" },
  { value: "coral", label: "Coral" },
  { value: "amber", label: "Amber" },
  { value: "emerald", label: "Emerald" },
];

function DepartmentsContent({ initialOpenNew }: { initialOpenNew: boolean }) {
  const { store, addDepartment, updateDepartment, deleteDepartment } = usePeopleFlow();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(initialOpenNew);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [leadName, setLeadName] = useState("");
  const [location, setLocation] = useState("");
  const [accent, setAccent] = useState<AccentColor>("purple");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCode("");
    setLeadName("");
    setLocation("");
    setAccent("purple");
    setDescription("");
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setName(dept.name);
    setCode(dept.code);
    setLeadName(dept.leadName);
    setLocation(dept.location);
    setAccent(dept.accent);
    setDescription(dept.description);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Department name is required";
    if (!code.trim()) next.code = "Code is required";
    else {
      const dup = store.departments.some(
        (d) => d.code.toLowerCase() === code.trim().toLowerCase() && d.id !== editing?.id
      );
      if (dup) next.code = "Department code already exists";
    }
    if (!leadName.trim()) next.leadName = "Department lead is required";
    if (!location.trim()) next.location = "Location is required";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      leadName: leadName.trim(),
      location: location.trim(),
      accent,
      description: description.trim() || "Core functional team within PeopleFlow.",
    };

    if (editing) {
      updateDepartment(editing.id, payload);
      showToast("Department updated", "success", `${payload.name} changes saved.`);
    } else {
      addDepartment(payload);
      showToast("Department created", "success", `${payload.name} was added.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Departments"
        description="Organize teams, department leads, and live employee counts across offices."
        badge={<Badge variant="teal">{store.departments.length} departments</Badge>}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Department
          </Button>
        }
      />

      {store.departments.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No departments yet"
          description="Create your first department to group employees and track team metrics."
          action={<Button onClick={openCreate}>Create Department</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {store.departments.map((dept) => {
            const members = store.employees.filter((e) => e.departmentId === dept.id);
            const activeCount = members.filter((e) => e.status === "Active").length;
            const style = ACCENT_STYLES[dept.accent];

            return (
              <Card
                key={dept.id}
                className="flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.softBg} ${style.text} border ${style.border}`}
                      >
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-[15px] font-semibold text-slate-900">
                            {dept.name}
                          </h3>
                          <span className="font-mono text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {dept.code}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {dept.location}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEdit(dept)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Edit department"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleting(dept)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete department"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {dept.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50/80 px-3.5 py-2.5 border border-slate-100">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        Department Lead
                      </p>
                      <p className="text-xs font-semibold text-slate-800 mt-0.5">{dept.leadName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        Employees
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5 flex items-center justify-end gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {members.length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-center -space-x-1.5 overflow-visible">
                    {members.slice(0, 4).map((m) => (
                      <Avatar
                        key={m.id}
                        firstName={m.firstName}
                        lastName={m.lastName}
                        gradient={m.avatarColor}
                        size="xs"
                        className="ring-2 ring-white"
                      />
                    ))}
                    {members.length > 4 && (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 ring-2 ring-white">
                        +{members.length - 4}
                      </span>
                    )}
                    {members.length === 0 && (
                      <span className="text-[11px] text-slate-400">No members assigned</span>
                    )}
                  </div>
                  <Link
                    href="/employees"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-600 hover:text-violet-700"
                  >
                    {activeCount} active
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Department" : "Create Department"}
        description="Define team details, lead, and visual accent color."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="dept-form">
              {editing ? "Save Changes" : "Create Department"}
            </Button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Department Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
                placeholder="e.g. Data & Analytics"
              />
            </div>
            <Input
              label="Code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              error={errors.code}
              placeholder="DATA"
              maxLength={8}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Department Lead"
              required
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              error={errors.leadName}
              placeholder="e.g. Maya Chen"
            />
            <Input
              label="Primary Location"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              error={errors.location}
              placeholder="e.g. London & Remote"
            />
          </div>
          <Select
            label="Accent Color"
            value={accent}
            onChange={(e) => setAccent(e.target.value as AccentColor)}
            options={ACCENT_OPTIONS}
          />
          <Textarea
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview of responsibilities and team focus..."
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteDepartment(deleting.id);
          showToast("Department deleted", "info", `${deleting.name} has been removed.`);
        }}
        title="Delete department?"
        message={
          deleting
            ? `Are you sure you want to delete ${deleting.name}? Any employees currently assigned (${store.employees.filter((e) => e.departmentId === deleting.id).length}) will become unassigned.`
            : ""
        }
        confirmLabel="Delete Department"
      />
    </div>
  );
}

function DepartmentsRouteInner() {
  const searchParams = useSearchParams();
  const openNew = searchParams.get("action") === "new";
  return <DepartmentsContent key={String(openNew)} initialOpenNew={openNew} />;
}

export default function DepartmentsPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <DepartmentsRouteInner />
    </Suspense>
  );
}
