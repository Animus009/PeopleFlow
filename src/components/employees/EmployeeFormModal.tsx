"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import type { Employee, EmploymentStatus, EmploymentType } from "@/types";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import { AVATAR_GRADIENTS, getTodayISO, isValidEmail } from "@/lib/utils";

interface EmployeeFormModalProps {
  open: boolean;
  onClose: () => void;
  employee?: Employee | null;
}

type FormState = Omit<Employee, "id" | "avatarColor">;

function buildInitial(employee?: Employee | null, nextIdNum?: number): FormState {
  if (employee) {
    return {
      employeeId: employee.employeeId,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone,
      jobTitle: employee.jobTitle,
      departmentId: employee.departmentId,
      employmentType: employee.employmentType,
      joiningDate: employee.joiningDate,
      dateOfBirth: employee.dateOfBirth || "",
      country: employee.country,
      workLocation: employee.workLocation,
      status: employee.status,
      shiftId: employee.shiftId || "",
      manager: employee.manager || "",
      bio: employee.bio || "",
    };
  }
  return {
    employeeId: `PF-${nextIdNum ?? 1015}`,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    jobTitle: "",
    departmentId: "",
    employmentType: "Full-time",
    joiningDate: getTodayISO(),
    dateOfBirth: "",
    country: "",
    workLocation: "",
    status: "Active",
    shiftId: "",
    manager: "",
    bio: "",
  };
}

export function EmployeeFormModal({ open, onClose, employee }: EmployeeFormModalProps) {
  if (!open) return null;
  return <EmployeeFormInner key={employee?.id ?? "new-employee"} onClose={onClose} employee={employee} />;
}

function EmployeeFormInner({ onClose, employee }: { onClose: () => void; employee?: Employee | null }) {
  const { store, addEmployee, updateEmployee } = usePeopleFlow();
  const { showToast } = useToast();

  const nextIdNum =
    store.employees.reduce((max, e) => {
      const m = e.employeeId.match(/(\d+)$/);
      const num = m ? parseInt(m[1], 10) : 1000;
      return Math.max(max, num);
    }, 1000) + 1;

  const [form, setForm] = useState<FormState>(() => buildInitial(employee, nextIdNum));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.employeeId.trim()) next.employeeId = "Employee ID is required";
    else {
      const dup = store.employees.some(
        (e) =>
          e.employeeId.toLowerCase() === form.employeeId.trim().toLowerCase() &&
          e.id !== employee?.id
      );
      if (dup) next.employeeId = "This Employee ID already exists";
    }
    if (!form.firstName.trim()) next.firstName = "First name is required";
    if (!form.lastName.trim()) next.lastName = "Last name is required";
    if (!form.email.trim()) next.email = "Work email is required";
    else if (!isValidEmail(form.email)) next.email = "Enter a valid email address";
    else {
      const dupEmail = store.employees.some(
        (e) =>
          e.email.toLowerCase() === form.email.trim().toLowerCase() &&
          e.id !== employee?.id
      );
      if (dupEmail) next.email = "This email is already assigned to another employee";
    }
    if (!form.phone.trim()) next.phone = "Phone number is required";
    if (!form.jobTitle.trim()) next.jobTitle = "Job title is required";
    if (!form.departmentId) next.departmentId = "Select a department";
    if (!form.joiningDate) next.joiningDate = "Joining date is required";
    if (!form.country.trim()) next.country = "Country is required";
    if (!form.workLocation.trim()) next.workLocation = "Work location is required";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      employeeId: form.employeeId.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      jobTitle: form.jobTitle.trim(),
      country: form.country.trim(),
      workLocation: form.workLocation.trim(),
      shiftId: form.shiftId || undefined,
      manager: form.manager?.trim() || undefined,
      bio: form.bio?.trim() || undefined,
    };

    if (employee) {
      updateEmployee(employee.id, payload);
      showToast("Employee updated", "success", `${payload.firstName} ${payload.lastName}'s profile was saved.`);
    } else {
      const avatarColor = AVATAR_GRADIENTS[store.employees.length % AVATAR_GRADIENTS.length];
      addEmployee({ ...payload, avatarColor });
      showToast("Employee added", "success", `${payload.firstName} ${payload.lastName} joined the directory.`);
    }
    onClose();
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={employee ? "Edit Employee" : "Add New Employee"}
      description={
        employee
          ? `Updating profile details for ${employee.firstName} ${employee.lastName}`
          : "Enter the employee's core employment and contact details."
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="employee-form">
            {employee ? "Save Changes" : "Create Employee"}
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Employee ID"
            required
            value={form.employeeId}
            onChange={(e) => setField("employeeId", e.target.value)}
            error={errors.employeeId}
            placeholder="PF-1015"
          />
          <Select
            label="Employment Status"
            required
            value={form.status}
            onChange={(e) => setField("status", e.target.value as EmploymentStatus)}
            options={[
              { value: "Active", label: "Active" },
              { value: "On Leave", label: "On Leave" },
              { value: "Probation", label: "Probation" },
              { value: "Terminated", label: "Terminated" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First Name"
            required
            value={form.firstName}
            onChange={(e) => setField("firstName", e.target.value)}
            error={errors.firstName}
            placeholder="e.g. Elena"
          />
          <Input
            label="Last Name"
            required
            value={form.lastName}
            onChange={(e) => setField("lastName", e.target.value)}
            error={errors.lastName}
            placeholder="e.g. Rossi"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Email Address (Gmail or company)"
            type="email"
            required
            value={form.email}
            onChange={(e) => setField("email", e.target.value)}
            error={errors.email}
            placeholder="name@gmail.com"
          />
          <Input
            label="Phone"
            required
            value={form.phone}
            onChange={(e) => setField("phone", e.target.value)}
            error={errors.phone}
            placeholder="+1 415 555 0123"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Job Title"
            required
            value={form.jobTitle}
            onChange={(e) => setField("jobTitle", e.target.value)}
            error={errors.jobTitle}
            placeholder="e.g. Product Designer"
          />
          <Select
            label="Department"
            required
            value={form.departmentId}
            onChange={(e) => setField("departmentId", e.target.value)}
            error={errors.departmentId}
            placeholder="Select department"
            options={store.departments.map((d) => ({ value: d.id, label: d.name }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Employment Type"
            required
            value={form.employmentType}
            onChange={(e) => setField("employmentType", e.target.value as EmploymentType)}
            options={[
              { value: "Full-time", label: "Full-time" },
              { value: "Part-time", label: "Part-time" },
              { value: "Contract", label: "Contract" },
              { value: "Intern", label: "Intern" },
            ]}
          />
          <Input
            label="Joining Date"
            type="date"
            required
            value={form.joiningDate}
            onChange={(e) => setField("joiningDate", e.target.value)}
            error={errors.joiningDate}
          />
          <Input
            label="Date of Birth"
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => setField("dateOfBirth", e.target.value)}
            hint="Used for dashboard birthdays"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Country"
            required
            value={form.country}
            onChange={(e) => setField("country", e.target.value)}
            error={errors.country}
            placeholder="e.g. United States"
          />
          <Input
            label="Work Location"
            required
            value={form.workLocation}
            onChange={(e) => setField("workLocation", e.target.value)}
            error={errors.workLocation}
            placeholder="e.g. San Francisco Office"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Assigned Shift"
            value={form.shiftId || ""}
            onChange={(e) => setField("shiftId", e.target.value)}
            placeholder="No shift assigned"
            options={store.shifts.map((s) => ({
              value: s.id,
              label: `${s.name} (${s.startTime}–${s.endTime})`,
            }))}
          />
          <Input
            label="Reporting Manager"
            value={form.manager || ""}
            onChange={(e) => setField("manager", e.target.value)}
            placeholder="e.g. Aarav Mehta"
          />
        </div>

        <Textarea
          label="Short Bio / Notes"
          rows={2}
          value={form.bio || ""}
          onChange={(e) => setField("bio", e.target.value)}
          placeholder="Optional summary of responsibilities or team focus..."
        />
      </form>
    </Modal>
  );
}
