"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Check,
  X,
  CalendarOff,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { AccentColor, LeaveStatus } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, getLeaveStatusVariant } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ACCENT_STYLES, calculateDaysBetween, formatDate, getTodayISO } from "@/lib/utils";

function LeaveContent({ initialOpenNew }: { initialOpenNew: boolean }) {
  const {
    store,
    addLeaveRequest,
    updateLeaveStatus,
    deleteLeaveRequest,
    addLeaveType,
    deleteLeaveType,
  } = usePeopleFlow();
  const { showToast } = useToast();

  const [section, setSection] = useState<"requests" | "types">("requests");
  const [statusFilter, setStatusFilter] = useState<"" | LeaveStatus>("");
  const [reqModalOpen, setReqModalOpen] = useState(initialOpenNew);
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [deletingReqId, setDeletingReqId] = useState<string | null>(null);
  const [deletingTypeId, setDeletingTypeId] = useState<string | null>(null);

  // Request form state
  const [empId, setEmpId] = useState(() => store.employees[0]?.id || "");
  const [leaveTypeId, setLeaveTypeId] = useState(() => store.leaveTypes[0]?.id || "");
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(getTodayISO());
  const [reason, setReason] = useState("");
  const [reqErrors, setReqErrors] = useState<Record<string, string>>({});

  // Leave type form state
  const [typeName, setTypeName] = useState("");
  const [typeCode, setTypeCode] = useState("");
  const [daysPerYear, setDaysPerYear] = useState("15");
  const [paid, setPaid] = useState("true");
  const [accent, setAccent] = useState<AccentColor>("blue");
  const [typeDesc, setTypeDesc] = useState("");
  const [typeErrors, setTypeErrors] = useState<Record<string, string>>({});

  const filteredRequests = useMemo(() => {
    return store.leaveRequests
      .filter((r) => (!statusFilter ? true : r.status === statusFilter))
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
  }, [store.leaveRequests, statusFilter]);

  const pendingCount = store.leaveRequests.filter((r) => r.status === "Pending").length;
  const approvedCount = store.leaveRequests.filter((r) => r.status === "Approved").length;
  const rejectedCount = store.leaveRequests.filter((r) => r.status === "Rejected").length;

  const calculatedDays = calculateDaysBetween(startDate, endDate);

  const handleOpenNewRequest = () => {
    setEmpId(store.employees[0]?.id || "");
    setLeaveTypeId(store.leaveTypes[0]?.id || "");
    setStartDate(getTodayISO());
    setEndDate(getTodayISO());
    setReason("");
    setReqErrors({});
    setReqModalOpen(true);
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!empId) next.empId = "Select an employee";
    if (!leaveTypeId) next.leaveTypeId = "Select a leave type";
    if (!startDate) next.startDate = "Start date is required";
    if (!endDate) next.endDate = "End date is required";
    else if (endDate < startDate) next.endDate = "End date cannot be before start date";
    if (!reason.trim()) next.reason = "Provide a brief reason";
    setReqErrors(next);
    if (Object.keys(next).length > 0) return;

    addLeaveRequest({
      employeeId: empId,
      leaveTypeId,
      startDate,
      endDate,
      days: calculatedDays || 1,
      reason: reason.trim(),
    });
    showToast("Leave request submitted", "success", "The request is now pending review.");
    setReqModalOpen(false);
  };

  const handleCreateType = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!typeName.trim()) next.typeName = "Name is required";
    if (!typeCode.trim()) next.typeCode = "Code is required";
    const days = Number(daysPerYear);
    if (Number.isNaN(days) || days < 1 || days > 365) next.daysPerYear = "Enter 1–365 days";
    setTypeErrors(next);
    if (Object.keys(next).length > 0) return;

    addLeaveType({
      name: typeName.trim(),
      code: typeCode.trim().toUpperCase(),
      daysPerYear: days,
      paid: paid === "true",
      accent,
      description: typeDesc.trim() || "Custom company leave policy.",
    });
    showToast("Leave type created", "success", `${typeName.trim()} is now available.`);
    setTypeModalOpen(false);
    setTypeName("");
    setTypeCode("");
    setTypeDesc("");
  };

  const handleDecision = (id: string, status: "Approved" | "Rejected", name: string) => {
    updateLeaveStatus(id, status, "Maya Chen");
    showToast(
      `Leave ${status.toLowerCase()}`,
      status === "Approved" ? "success" : "info",
      `${name}'s request has been updated.`
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Leave Management"
        description="Review time-off requests, manage leave policies, and approve or reject applications."
        badge={
          pendingCount > 0 ? (
            <Badge variant="amber" dot>
              {pendingCount} pending
            </Badge>
          ) : (
            <Badge variant="emerald">All reviewed</Badge>
          )
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setTypeModalOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" />
              Add Leave Type
            </Button>
            <Button onClick={handleOpenNewRequest}>
              <Plus className="h-4 w-4" />
              New Request
            </Button>
          </>
        }
      />

      {/* Quick summary bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Pending Review</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{pendingCount}</p>
          </div>
          <Badge variant="amber" dot>Awaiting</Badge>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Approved Requests</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{approvedCount}</p>
          </div>
          <Badge variant="emerald" dot>Approved</Badge>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Rejected Requests</p>
            <p className="mt-1 text-2xl font-bold text-rose-600">{rejectedCount}</p>
          </div>
          <Badge variant="coral" dot>Declined</Badge>
        </Card>
      </div>

      {/* Section switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            onClick={() => setSection("requests")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              section === "requests"
                ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Leave Requests ({store.leaveRequests.length})
          </button>
          <button
            onClick={() => setSection("types")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              section === "types"
                ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Leave Types ({store.leaveTypes.length})
          </button>
        </div>

        {section === "requests" && (
          <div className="flex items-center gap-1.5">
            {(["", "Pending", "Approved", "Rejected"] as const).map((st) => (
              <button
                key={st || "all"}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === st
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {st || "All"}
              </button>
            ))}
          </div>
        )}
      </div>

      {section === "requests" ? (
        filteredRequests.length === 0 ? (
          <EmptyState
            icon={<CalendarOff className="h-6 w-6" />}
            title="No leave requests match"
            description="Submit a new leave request or clear the active status filter."
            action={<Button onClick={handleOpenNewRequest}>New Request</Button>}
          />
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((req) => {
              const emp = store.employees.find((e) => e.id === req.employeeId);
              const lt = store.leaveTypes.find((t) => t.id === req.leaveTypeId);
              const dept = store.departments.find((d) => d.id === emp?.departmentId);
              const fullName = emp ? `${emp.firstName} ${emp.lastName}` : "Unknown Employee";

              return (
                <Card key={req.id} className="transition-all hover:shadow-md">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <Avatar
                        firstName={emp?.firstName || "?"}
                        lastName={emp?.lastName || ""}
                        gradient={emp?.avatarColor}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{fullName}</h3>
                          <Badge variant={lt?.accent || "blue"}>{lt?.name || "Leave"}</Badge>
                          <Badge variant={getLeaveStatusVariant(req.status)} dot>
                            {req.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {dept?.name || "Unassigned"} ·{" "}
                          <strong className="text-slate-700">
                            {formatDate(req.startDate, store.settings.dateFormat)}
                            {req.endDate !== req.startDate
                              ? ` – ${formatDate(req.endDate, store.settings.dateFormat)}`
                              : ""}
                          </strong>{" "}
                          ({req.days} day{req.days === 1 ? "" : "s"})
                        </p>
                        <p className="mt-1.5 text-xs text-slate-600">{req.reason}</p>
                        {req.reviewedBy && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            Reviewed by {req.reviewedBy}
                            {req.reviewNote ? ` — "${req.reviewNote}"` : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                      {req.status === "Pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleDecision(req.id, "Approved", fullName)}
                            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleDecision(req.id, "Rejected", fullName)}
                            className="border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </>
                      )}
                      <button
                        onClick={() => setDeletingReqId(req.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete request"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {store.leaveTypes.map((lt) => {
            const style = ACCENT_STYLES[lt.accent];
            const usedCount = store.leaveRequests.filter((r) => r.leaveTypeId === lt.id).length;
            return (
              <Card key={lt.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold ${style.softBg} ${style.text} border ${style.border}`}
                      >
                        {lt.code}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{lt.name}</h3>
                        <p className="text-[11px] text-slate-500">
                          {lt.paid ? "Paid Policy" : "Unpaid Policy"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDeletingTypeId(lt.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Delete leave type"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed">{lt.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-semibold text-slate-800">{lt.daysPerYear} days / year</span>
                  <span className="text-slate-400">{usedCount} request(s)</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* New Leave Request Modal */}
      <Modal
        open={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        title="Submit Leave Request"
        description="Create a new time-off request for an employee."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReqModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="leave-req-form">
              Submit Request
            </Button>
          </>
        }
      >
        <form id="leave-req-form" onSubmit={handleCreateRequest} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Employee"
              required
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              error={reqErrors.empId}
              placeholder="Select employee"
              options={store.employees.map((e) => ({
                value: e.id,
                label: `${e.firstName} ${e.lastName}`,
              }))}
            />
            <Select
              label="Leave Type"
              required
              value={leaveTypeId}
              onChange={(e) => setLeaveTypeId(e.target.value)}
              error={reqErrors.leaveTypeId}
              placeholder="Select leave type"
              options={store.leaveTypes.map((t) => ({ value: t.id, label: t.name }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Start Date"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              error={reqErrors.startDate}
            />
            <Input
              label="End Date"
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              error={reqErrors.endDate}
            />
          </div>
          <div className="rounded-xl bg-violet-50/70 border border-violet-100 px-3.5 py-2 text-xs text-violet-800">
            Total duration:{" "}
            <strong>
              {calculatedDays} day{calculatedDays === 1 ? "" : "s"}
            </strong>
          </div>
          <Textarea
            label="Reason"
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={reqErrors.reason}
            placeholder="Briefly explain the leave request..."
          />
        </form>
      </Modal>

      {/* New Leave Type Modal */}
      <Modal
        open={typeModalOpen}
        onClose={() => setTypeModalOpen(false)}
        title="Add Leave Type"
        description="Configure a new leave category and yearly allowance."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTypeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="leave-type-form">
              Save Policy
            </Button>
          </>
        }
      >
        <form id="leave-type-form" onSubmit={handleCreateType} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Leave Type Name"
                required
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                error={typeErrors.typeName}
                placeholder="e.g. Bereavement Leave"
              />
            </div>
            <Input
              label="Code"
              required
              value={typeCode}
              onChange={(e) => setTypeCode(e.target.value)}
              error={typeErrors.typeCode}
              placeholder="BL"
              maxLength={6}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Days / Year"
              type="number"
              min="1"
              max="365"
              required
              value={daysPerYear}
              onChange={(e) => setDaysPerYear(e.target.value)}
              error={typeErrors.daysPerYear}
            />
            <Select
              label="Paid Status"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              options={[
                { value: "true", label: "Paid" },
                { value: "false", label: "Unpaid" },
              ]}
            />
            <Select
              label="Accent"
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
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={typeDesc}
            onChange={(e) => setTypeDesc(e.target.value)}
            placeholder="Eligibility and approval guidance..."
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingReqId)}
        onClose={() => setDeletingReqId(null)}
        onConfirm={() => {
          if (!deletingReqId) return;
          deleteLeaveRequest(deletingReqId);
          showToast("Leave request deleted", "info");
        }}
        title="Delete leave request?"
        message="This will remove the leave request from your local demo storage."
      />

      <ConfirmDialog
        open={Boolean(deletingTypeId)}
        onClose={() => setDeletingTypeId(null)}
        onConfirm={() => {
          if (!deletingTypeId) return;
          deleteLeaveType(deletingTypeId);
          showToast("Leave type removed", "info");
        }}
        title="Delete leave type?"
        message="Existing requests referencing this policy will remain but lose their policy label."
      />
    </div>
  );
}

function LeaveRouteInner() {
  const searchParams = useSearchParams();
  const openNew = searchParams.get("action") === "new";
  return <LeaveContent key={String(openNew)} initialOpenNew={openNew} />;
}

export default function LeavePage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <LeaveRouteInner />
    </Suspense>
  );
}
