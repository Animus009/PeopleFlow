"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Clock3,
  Globe,
  UserCheck,
  Pencil,
  Trash2,
  Cake,
  Briefcase,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import {
  Badge,
  getAttendanceStatusVariant,
  getEmployeeStatusVariant,
  getLeaveStatusVariant,
} from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { EmployeeFormModal } from "./EmployeeFormModal";
import { formatDate } from "@/lib/utils";

export function EmployeeProfileView({ id }: { id: string }) {
  const router = useRouter();
  const { store, deleteEmployee } = usePeopleFlow();
  const { showToast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const employee = store.employees.find((e) => e.id === id);

  if (!employee) {
    return (
      <div className="space-y-4">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>
        <EmptyState
          icon={<UserCheck className="h-6 w-6" />}
          title="Employee not found"
          description="This employee record may have been deleted or does not exist in demo data."
          action={
            <Link href="/employees">
              <Button>Go to Directory</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const department = store.departments.find((d) => d.id === employee.departmentId);
  const shift = store.shifts.find((s) => s.id === employee.shiftId);
  const attendanceHistory = store.attendance
    .filter((a) => a.employeeId === employee.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);
  const leaveHistory = store.leaveRequests
    .filter((l) => l.employeeId === employee.id)
    .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));

  const handleConfirmDelete = () => {
    deleteEmployee(employee.id);
    showToast("Employee removed", "info", `${employee.firstName} ${employee.lastName} was deleted.`);
    router.push("/employees");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </Button>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* Profile Hero */}
      <Card padding="lg" className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-violet-600/12 via-blue-600/10 to-teal-500/12" />
        <div className="relative pt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <Avatar
              firstName={employee.firstName}
              lastName={employee.lastName}
              gradient={employee.avatarColor}
              size="xl"
              className="ring-4 ring-white shadow-lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-slate-900">
                  {employee.firstName} {employee.lastName}
                </h1>
                <Badge variant={getEmployeeStatusVariant(employee.status)} dot>
                  {employee.status}
                </Badge>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-600">{employee.jobTitle}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded-md text-slate-700 font-medium">
                  {employee.employeeId}
                </span>
                {department && <Badge variant={department.accent}>{department.name}</Badge>}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {employee.workLocation}, {employee.country}
                </span>
              </div>
            </div>
          </div>
        </div>
        {employee.bio && (
          <p className="relative mt-5 max-w-3xl text-sm leading-relaxed text-slate-600 border-t border-slate-100 pt-4">
            {employee.bio}
          </p>
        )}
      </Card>

      {/* Detail grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Employment Details" description="Core record & contact info" />
          <dl className="space-y-3.5 text-sm">
            {[
              { icon: Mail, label: "Work Email", value: employee.email },
              { icon: Phone, label: "Phone", value: employee.phone },
              { icon: Building2, label: "Department", value: department?.name || "Unassigned" },
              { icon: Briefcase, label: "Employment Type", value: employee.employmentType },
              { icon: Calendar, label: "Joining Date", value: formatDate(employee.joiningDate, store.settings.dateFormat) },
              { icon: Globe, label: "Country", value: employee.country },
              { icon: MapPin, label: "Work Location", value: employee.workLocation },
              { icon: Clock3, label: "Shift", value: shift ? `${shift.name} (${shift.startTime}–${shift.endTime})` : "Not assigned" },
              { icon: UserCheck, label: "Manager", value: employee.manager || "—" },
              { icon: Cake, label: "Birthday", value: employee.dateOfBirth ? formatDate(employee.dateOfBirth, store.settings.dateFormat) : "—" },
            ].map((row) => (
              <div key={row.label} className="flex items-start gap-3">
                <row.icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <dt className="text-[11px] font-medium text-slate-400">{row.label}</dt>
                  <dd className="text-[13px] font-medium text-slate-800 break-words">{row.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Card>

        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader title="Recent Attendance" description="Latest logged check-ins" />
            {attendanceHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No attendance records logged for this employee yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500">
                      <th className="pb-2.5 font-semibold">Date</th>
                      <th className="pb-2.5 font-semibold">Check In</th>
                      <th className="pb-2.5 font-semibold">Check Out</th>
                      <th className="pb-2.5 font-semibold">Mode</th>
                      <th className="pb-2.5 font-semibold">Hours</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendanceHistory.map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-2.5 font-medium text-slate-800">
                          {formatDate(rec.date, store.settings.dateFormat)}
                        </td>
                        <td className="py-2.5 text-slate-600">{rec.checkIn || "—"}</td>
                        <td className="py-2.5 text-slate-600">{rec.checkOut || "—"}</td>
                        <td className="py-2.5 text-slate-600">{rec.workMode}</td>
                        <td className="py-2.5 text-slate-600">{rec.hoursWorked}h</td>
                        <td className="py-2.5">
                          <Badge variant={getAttendanceStatusVariant(rec.status)} dot>
                            {rec.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Leave History" description="Submitted and reviewed leave requests" />
            {leaveHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No leave requests recorded for this employee.</p>
            ) : (
              <div className="space-y-2.5">
                {leaveHistory.map((req) => {
                  const lt = store.leaveTypes.find((t) => t.id === req.leaveTypeId);
                  return (
                    <div
                      key={req.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-semibold text-slate-900">
                            {lt?.name || "Leave"}
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatDate(req.startDate, store.settings.dateFormat)} –{" "}
                            {formatDate(req.endDate, store.settings.dateFormat)} ({req.days}d)
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{req.reason}</p>
                      </div>
                      <Badge variant={getLeaveStatusVariant(req.status)} dot>
                        {req.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      <EmployeeFormModal open={editOpen} onClose={() => setEditOpen(false)} employee={employee} />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete employee?"
        message={`This will permanently remove ${employee.firstName} ${employee.lastName} (${employee.employeeId}) along with their attendance and leave records from local demo data.`}
        confirmLabel="Delete Employee"
      />
    </div>
  );
}
