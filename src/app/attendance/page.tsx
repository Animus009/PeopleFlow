"use client";

import React, { useState, useMemo } from "react";
import {
  CalendarCheck2,
  UserCheck,
  UserX,
  Clock,
  Plus,
  Search,
  Trash2,
  Pencil,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { AttendanceRecord, AttendanceStatus } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, getAttendanceStatusVariant } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { formatDate, getTodayISO } from "@/lib/utils";

type TabFilter = "All" | "Present" | "Absent" | "Late" | "On Leave";

export default function AttendancePage() {
  const { store, addAttendance, updateAttendance, deleteAttendance } = usePeopleFlow();
  const { showToast } = useToast();

  const today = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(today);
  const [tab, setTab] = useState<TabFilter>("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"daily" | "history">("daily");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [deleting, setDeleting] = useState<AttendanceRecord | null>(null);

  const [empId, setEmpId] = useState("");
  const [date, setDate] = useState(today);
  const [status, setStatus] = useState<AttendanceStatus>("Present");
  const [checkIn, setCheckIn] = useState("09:00");
  const [checkOut, setCheckOut] = useState("17:30");
  const [workMode, setWorkMode] = useState<AttendanceRecord["workMode"]>("Office");
  const [hoursWorked, setHoursWorked] = useState("8");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const dailyRecords = useMemo(
    () => store.attendance.filter((r) => r.date === selectedDate),
    [store.attendance, selectedDate]
  );

  const stats = useMemo(() => {
    const present = dailyRecords.filter((r) => r.status === "Present" || r.status === "Half Day").length;
    const late = dailyRecords.filter((r) => r.status === "Late").length;
    const absent = dailyRecords.filter((r) => r.status === "Absent").length;
    const onLeave = dailyRecords.filter((r) => r.status === "On Leave").length;
    const eligible = dailyRecords.length - onLeave;
    const rate = eligible > 0 ? Math.round(((present + late) / eligible) * 100) : 0;
    return { present, late, absent, onLeave, rate };
  }, [dailyRecords]);

  const displayedRecords = useMemo(() => {
    const base = viewMode === "daily" ? dailyRecords : store.attendance;
    const q = search.trim().toLowerCase();
    return base
      .filter((r) => {
        if (tab !== "All") {
          if (tab === "Present") {
            if (r.status !== "Present" && r.status !== "Half Day") return false;
          } else if (r.status !== tab) {
            return false;
          }
        }
        if (!q) return true;
        const emp = store.employees.find((e) => e.id === r.employeeId);
        if (!emp) return false;
        return (
          `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
          emp.employeeId.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [viewMode, dailyRecords, store.attendance, store.employees, tab, search]);

  const openCreate = () => {
    setEditing(null);
    setEmpId(store.employees[0]?.id || "");
    setDate(selectedDate);
    setStatus("Present");
    setCheckIn("09:00");
    setCheckOut("17:30");
    setWorkMode("Office");
    setHoursWorked("8");
    setNotes("");
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (rec: AttendanceRecord) => {
    setEditing(rec);
    setEmpId(rec.employeeId);
    setDate(rec.date);
    setStatus(rec.status);
    setCheckIn(rec.checkIn || "");
    setCheckOut(rec.checkOut || "");
    setWorkMode(rec.workMode);
    setHoursWorked(String(rec.hoursWorked));
    setNotes(rec.notes || "");
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!empId) next.empId = "Select an employee";
    if (!date) next.date = "Date is required";
    const hrs = Number(hoursWorked);
    if (Number.isNaN(hrs) || hrs < 0 || hrs > 24) next.hoursWorked = "Enter hours between 0 and 24";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const noClock = status === "Absent" || status === "On Leave";
    const payload = {
      employeeId: empId,
      date,
      status,
      workMode,
      checkIn: noClock ? undefined : checkIn || undefined,
      checkOut: noClock ? undefined : checkOut || undefined,
      hoursWorked: noClock ? 0 : hrs,
      notes: notes.trim() || undefined,
    };

    if (editing) {
      updateAttendance(editing.id, payload);
      showToast("Attendance updated", "success", "Record changes saved locally.");
    } else {
      addAttendance(payload);
      showToast("Attendance logged", "success", "New attendance entry recorded.");
    }
    setModalOpen(false);
  };

  const tabs: TabFilter[] = ["All", "Present", "Absent", "Late", "On Leave"];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Attendance"
        description="Track daily check-ins, late arrivals, absences, and historical attendance logs."
        badge={<Badge variant="emerald">{stats.rate}% rate</Badge>}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Log Attendance
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Present Employees"
          value={stats.present}
          icon={<UserCheck className="h-5 w-5" />}
          accent="teal"
          sublabel={`On ${formatDate(selectedDate, store.settings.dateFormat)}`}
        />
        <StatCard
          label="Late Arrivals"
          value={stats.late}
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
          sublabel="After grace period"
        />
        <StatCard
          label="Absent Employees"
          value={stats.absent}
          icon={<UserX className="h-5 w-5" />}
          accent="coral"
          sublabel="Unplanned / missing"
        />
        <StatCard
          label="Attendance Rate"
          value={`${stats.rate}%`}
          icon={<CalendarCheck2 className="h-5 w-5" />}
          accent="blue"
          sublabel={`${stats.onLeave} on approved leave`}
        />
      </section>

      <AttendanceChart />

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((item) => (
                <button
                  key={item}
                  onClick={() => setTab(item)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    tab === item
                      ? "bg-violet-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 shrink-0">
              <button
                onClick={() => setViewMode("daily")}
                className={`rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === "daily" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
                }`}
              >
                Daily
              </button>
              <button
                onClick={() => setViewMode("history")}
                className={`rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === "history" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
                }`}
              >
                Full History
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="w-full sm:w-64">
              <Input
                leftIcon={<Search className="h-3.5 w-3.5" />}
                placeholder="Search employee by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            {viewMode === "daily" && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/15"
              />
            )}
          </div>
        </div>

        {displayedRecords.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<CalendarCheck2 className="h-5 w-5" />}
              title="No attendance records found"
              description="Try switching dates, changing status tabs, or logging a new attendance entry."
              action={<Button onClick={openCreate}>Log Attendance</Button>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3">Employee</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Check In</th>
                  <th className="px-3 py-3">Check Out</th>
                  <th className="px-3 py-3">Mode</th>
                  <th className="px-3 py-3">Hours</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedRecords.slice(0, 60).map((rec) => {
                  const emp = store.employees.find((e) => e.id === rec.employeeId);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            firstName={emp?.firstName || "?"}
                            lastName={emp?.lastName || ""}
                            gradient={emp?.avatarColor}
                            size="sm"
                          />
                          <div>
                            <p className="text-[13px] font-semibold text-slate-900">
                              {emp ? `${emp.firstName} ${emp.lastName}` : "Unknown Employee"}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {emp?.employeeId || "—"} {rec.notes ? `· ${rec.notes}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {formatDate(rec.date, store.settings.dateFormat)}
                      </td>
                      <td className="px-3 py-3 text-xs font-mono text-slate-700">{rec.checkIn || "—"}</td>
                      <td className="px-3 py-3 text-xs font-mono text-slate-700">{rec.checkOut || "—"}</td>
                      <td className="px-3 py-3 text-xs text-slate-600">{rec.workMode}</td>
                      <td className="px-3 py-3 text-xs font-medium text-slate-700">{rec.hoursWorked}h</td>
                      <td className="px-3 py-3">
                        <Badge variant={getAttendanceStatusVariant(rec.status)} dot>
                          {rec.status}
                        </Badge>
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(rec)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit record"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleting(rec)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Delete record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Attendance Record" : "Log Attendance"}
        description="Record or update employee check-in details."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="att-form">
              {editing ? "Save Changes" : "Save Entry"}
            </Button>
          </>
        }
      >
        <form id="att-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Employee"
              required
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              error={errors.empId}
              placeholder="Select employee"
              options={store.employees.map((e) => ({
                value: e.id,
                label: `${e.firstName} ${e.lastName} (${e.employeeId})`,
              }))}
            />
            <Input
              label="Date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              error={errors.date}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
              options={[
                { value: "Present", label: "Present" },
                { value: "Late", label: "Late" },
                { value: "Half Day", label: "Half Day" },
                { value: "Absent", label: "Absent" },
                { value: "On Leave", label: "On Leave" },
              ]}
            />
            <Select
              label="Work Mode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as AttendanceRecord["workMode"])}
              options={[
                { value: "Office", label: "Office" },
                { value: "Remote", label: "Remote" },
                { value: "Hybrid", label: "Hybrid" },
              ]}
            />
            <Input
              label="Hours Worked"
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={hoursWorked}
              onChange={(e) => setHoursWorked(e.target.value)}
              error={errors.hoursWorked}
              disabled={status === "Absent" || status === "On Leave"}
            />
          </div>
          {status !== "Absent" && status !== "On Leave" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Check In" type="time" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              <Input label="Check Out" type="time" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
          )}
          <Textarea
            label="Notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional context (e.g. delayed transit, half-day request)"
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteAttendance(deleting.id);
          showToast("Attendance record deleted", "info");
        }}
        title="Delete attendance record?"
        message="This will permanently remove this attendance log entry from local demo storage."
      />
    </div>
  );
}
