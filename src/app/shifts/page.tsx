"use client";

import React, { useState } from "react";
import { Plus, Clock3, Globe, Pencil, Trash2, Users } from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { AccentColor, Shift } from "@/types";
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

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ShiftsPage() {
  const { store, addShift, updateShift, deleteShift, assignEmployeeShift } = usePeopleFlow();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Shift | null>(null);
  const [deleting, setDeleting] = useState<Shift | null>(null);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:30");
  const [timezone, setTimezone] = useState("UTC");
  const [workDays, setWorkDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [breakMinutes, setBreakMinutes] = useState("60");
  const [graceMinutes, setGraceMinutes] = useState("15");
  const [accent, setAccent] = useState<AccentColor>("blue");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCode("");
    setStartTime("09:00");
    setEndTime("17:30");
    setTimezone("UTC");
    setWorkDays(["Mon", "Tue", "Wed", "Thu", "Fri"]);
    setBreakMinutes("60");
    setGraceMinutes("15");
    setAccent("blue");
    setDescription("");
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (shift: Shift) => {
    setEditing(shift);
    setName(shift.name);
    setCode(shift.code);
    setStartTime(shift.startTime);
    setEndTime(shift.endTime);
    setTimezone(shift.timezone);
    setWorkDays(shift.workDays);
    setBreakMinutes(String(shift.breakMinutes));
    setGraceMinutes(String(shift.graceMinutes));
    setAccent(shift.accent);
    setDescription(shift.description);
    setErrors({});
    setModalOpen(true);
  };

  const toggleDay = (day: string) => {
    setWorkDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Shift name is required";
    if (!code.trim()) next.code = "Code is required";
    if (!timezone.trim()) next.timezone = "Timezone is required";
    if (workDays.length === 0) next.workDays = "Select at least one working day";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      startTime,
      endTime,
      timezone: timezone.trim(),
      workDays,
      breakMinutes: Math.max(0, Number(breakMinutes) || 0),
      graceMinutes: Math.max(0, Number(graceMinutes) || 0),
      accent,
      description: description.trim() || "Standard regional working shift.",
    };

    if (editing) {
      updateShift(editing.id, payload);
      showToast("Shift updated", "success", `${payload.name} schedule saved.`);
    } else {
      addShift(payload);
      showToast("Shift created", "success", `${payload.name} is now ready for assignments.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Shifts"
        description="Configure regional working schedules, grace periods, and employee shift assignments."
        badge={<Badge variant="purple">{store.shifts.length} shifts</Badge>}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Shift
          </Button>
        }
      />

      {store.shifts.length === 0 ? (
        <EmptyState
          icon={<Clock3 className="h-6 w-6" />}
          title="No shifts configured"
          description="Create your first work shift to assign global team schedules."
          action={<Button onClick={openCreate}>Create Shift</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {store.shifts.map((shift) => {
            const members = store.employees.filter((e) => e.shiftId === shift.id);
            const style = ACCENT_STYLES[shift.accent];

            return (
              <Card key={shift.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.softBg} ${style.text} border ${style.border}`}
                      >
                        <Clock3 className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[15px] font-semibold text-slate-900">{shift.name}</h3>
                          <span className="font-mono text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {shift.code}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <Globe className="h-3 w-3" />
                          {shift.timezone}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(shift)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                        title="Edit shift"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleting(shift)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="Delete shift"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-600">{shift.description}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl bg-slate-50/80 border border-slate-100 p-3 text-center">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Hours</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5 font-mono">
                        {shift.startTime}–{shift.endTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Break</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">{shift.breakMinutes}m</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Grace</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">{shift.graceMinutes}m</p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {ALL_DAYS.map((day) => {
                      const active = shift.workDays.includes(day);
                      return (
                        <span
                          key={day}
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-medium ${
                            active
                              ? `${style.softBg} ${style.text} border ${style.border}`
                              : "bg-slate-50 text-slate-300 border border-slate-100"
                          }`}
                        >
                          {day}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center -space-x-1.5 overflow-visible">
                    {members.slice(0, 5).map((m) => (
                      <Avatar
                        key={m.id}
                        firstName={m.firstName}
                        lastName={m.lastName}
                        gradient={m.avatarColor}
                        size="xs"
                        className="ring-2 ring-white"
                      />
                    ))}
                    {members.length > 5 && (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 ring-2 ring-white">
                        +{members.length - 5}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {members.length} assigned
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Employee Assignment Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-semibold text-slate-900">Shift Assignments</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Quickly reassign employees between regional shift schedules.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 pl-5 pr-3">Employee</th>
                <th className="px-3 py-3">Location</th>
                <th className="py-3 pl-3 pr-5">Assigned Shift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {store.employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/60">
                  <td className="py-3 pl-5 pr-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        firstName={emp.firstName}
                        lastName={emp.lastName}
                        gradient={emp.avatarColor}
                        size="sm"
                      />
                      <div>
                        <p className="text-[13px] font-semibold text-slate-900">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-[11px] text-slate-500">{emp.jobTitle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-600">
                    {emp.workLocation}, {emp.country}
                  </td>
                  <td className="py-3 pl-3 pr-5 w-64">
                    <Select
                      aria-label={`Shift for ${emp.firstName} ${emp.lastName}`}
                      value={emp.shiftId || ""}
                      onChange={(e) => {
                        assignEmployeeShift(emp.id, e.target.value || undefined);
                        showToast(
                          "Shift updated",
                          "success",
                          `Updated shift for ${emp.firstName} ${emp.lastName}.`
                        );
                      }}
                      placeholder="Unassigned"
                      options={store.shifts.map((s) => ({
                        value: s.id,
                        label: `${s.name} (${s.startTime}–${s.endTime})`,
                      }))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Shift" : "Create Shift"}
        description="Define shift hours, timezone, working days, and grace period."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="shift-form">
              {editing ? "Save Changes" : "Create Shift"}
            </Button>
          </>
        }
      >
        <form id="shift-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Shift Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
                placeholder="e.g. EU Early Shift"
              />
            </div>
            <Input
              label="Code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              error={errors.code}
              placeholder="EU-02"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Start Time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <Input label="End Time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <Input
                label="Timezone"
                required
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                error={errors.timezone}
                placeholder="UTC"
              />
            </div>
            <Input
              label="Break (min)"
              type="number"
              min="0"
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(e.target.value)}
            />
            <Input
              label="Grace (min)"
              type="number"
              min="0"
              value={graceMinutes}
              onChange={(e) => setGraceMinutes(e.target.value)}
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700">Working Days *</p>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const active = workDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-violet-300 bg-violet-50 text-violet-700"
                        : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            {errors.workDays && <p className="mt-1 text-xs text-rose-600">{errors.workDays}</p>}
          </div>
          <Select
            label="Accent Color"
            value={accent}
            onChange={(e) => setAccent(e.target.value as AccentColor)}
            options={[
              { value: "blue", label: "Blue" },
              { value: "purple", label: "Purple" },
              { value: "teal", label: "Teal" },
              { value: "coral", label: "Coral" },
              { value: "amber", label: "Amber" },
              { value: "emerald", label: "Emerald" },
            ]}
          />
          <Textarea
            label="Description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Who should follow this shift schedule..."
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteShift(deleting.id);
          showToast("Shift deleted", "info", `${deleting.name} has been removed.`);
        }}
        title="Delete shift?"
        message="Employees assigned to this shift will become unassigned."
      />
    </div>
  );
}
