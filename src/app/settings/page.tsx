"use client";

import React, { useState } from "react";
import { Save, RotateCcw, Download, Database, Bell, Building2, CheckCircle2 } from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { WorkspaceSettings } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { downloadTextFile, isValidEmail } from "@/lib/utils";

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
          checked ? "bg-violet-600" : "bg-slate-200"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { store } = usePeopleFlow();
  return <SettingsForm key={store.lastUpdated} />;
}

function SettingsForm() {
  const { store, updateSettings, resetDemoData, exportAllData, syncStatus } = usePeopleFlow();
  const { showToast } = useToast();

  const [form, setForm] = useState<WorkspaceSettings>(store.settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const setField = <K extends keyof WorkspaceSettings>(key: K, value: WorkspaceSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.companyName.trim()) next.companyName = "Organization name is required";
    if (!isValidEmail(form.supportEmail)) next.supportEmail = "Enter a valid support email";
    if (form.workingHoursPerDay < 1 || form.workingHoursPerDay > 24) {
      next.workingHoursPerDay = "Enter hours between 1 and 24";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    updateSettings({
      ...form,
      companyName: form.companyName.trim(),
      tagline: form.tagline.trim() || "People First. Work Smarter.",
      supportEmail: form.supportEmail.trim(),
    });
    showToast("Settings saved", "success", "Workspace preferences updated locally.");
  };

  const handleExport = () => {
    downloadTextFile("peopleflow-demo-backup.json", exportAllData(), "application/json");
    showToast("Backup exported", "success", "Downloaded full localStorage snapshot as JSON.");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Settings"
        description="Configure organization details, notifications, and workspace data backup."
        badge={<Badge variant="emerald" dot>Auto-Saved</Badge>}
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-5 lg:grid-cols-3" noValidate>
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader
              title="Organization Profile"
              description="Workspace branding and regional defaults"
              action={<Building2 className="h-4 w-4 text-slate-400" />}
            />
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Company Name"
                  required
                  value={form.companyName}
                  onChange={(e) => setField("companyName", e.target.value)}
                  error={errors.companyName}
                />
                <Input
                  label="Tagline"
                  value={form.tagline}
                  onChange={(e) => setField("tagline", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="HR Support Email"
                  type="email"
                  required
                  value={form.supportEmail}
                  onChange={(e) => setField("supportEmail", e.target.value)}
                  error={errors.supportEmail}
                />
                <Input
                  label="Website"
                  value={form.website}
                  onChange={(e) => setField("website", e.target.value)}
                />
              </div>
              <Input
                label="Global Hubs / Headquarters"
                value={form.headquarters}
                onChange={(e) => setField("headquarters", e.target.value)}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.2fr_1.2fr_0.75fr]">
                <Select
                  label="Default Timezone"
                  value={form.defaultTimezone}
                  onChange={(e) => setField("defaultTimezone", e.target.value)}
                  options={[
                    { value: "UTC", label: "UTC" },
                    { value: "America/New_York", label: "America/New_York" },
                    { value: "Europe/London", label: "Europe/London" },
                    { value: "Asia/Kolkata", label: "Asia/Kolkata" },
                    { value: "Asia/Singapore", label: "Asia/Singapore" },
                  ]}
                />
                <Select
                  label="Date Format"
                  value={form.dateFormat}
                  onChange={(e) =>
                    setField("dateFormat", e.target.value as WorkspaceSettings["dateFormat"])
                  }
                  options={[
                    { value: "MMM DD, YYYY", label: "MMM DD, YYYY" },
                    { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                    { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                  ]}
                />
                <Input
                  label="Hours / Day"
                  type="number"
                  min="1"
                  max="24"
                  value={form.workingHoursPerDay}
                  onChange={(e) => setField("workingHoursPerDay", Number(e.target.value))}
                  error={errors.workingHoursPerDay}
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Notifications"
              description="Simulated alert preferences stored locally"
              action={<Bell className="h-4 w-4 text-slate-400" />}
            />
            <div>
              <ToggleRow
                label="Email digests"
                description="Weekly summary of headcount, birthdays, and attendance."
                checked={form.emailNotifications}
                onChange={(v) => setField("emailNotifications", v)}
              />
              <ToggleRow
                label="Leave request alerts"
                description="Highlight new pending leave requests in the sidebar badge."
                checked={form.leaveAlertNotifications}
                onChange={(v) => setField("leaveAlertNotifications", v)}
              />
              <ToggleRow
                label="Attendance anomaly alerts"
                description="Flag repeated late arrivals or unplanned absences."
                checked={form.attendanceAlerts}
                onChange={(v) => setField("attendanceAlerts", v)}
              />
              <ToggleRow
                label="Birthday reminders"
                description="Show upcoming employee birthdays on the dashboard."
                checked={form.birthdayReminders}
                onChange={(v) => setField("birthdayReminders", v)}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-1">
          <Card>
            <CardHeader
              title="Data &amp; Storage"
              description="Your records are saved automatically"
              action={<Database className="h-4 w-4 text-violet-500" />}
            />
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 leading-relaxed">
              <div className="flex items-center gap-1.5 font-semibold mb-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {syncStatus === "synced"
                  ? "Cloud Synced to Supabase"
                  : syncStatus === "syncing"
                    ? "Syncing to Supabase..."
                    : "Saved Automatically"}
              </div>
              {syncStatus === "synced" || syncStatus === "syncing"
                ? "All employees, departments, attendance logs, leaves, shifts, holidays, and documents are securely saved in your private cloud database and stay synced across every device you sign in on."
                : "Every employee, department, leave decision, attendance log, shift, holiday, and document change is saved automatically in your browser storage so you can close the tab and see all your data again when you return."}
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Employees</dt>
                <dd className="font-semibold text-slate-900">{store.employees.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Departments</dt>
                <dd className="font-semibold text-slate-900">{store.departments.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Attendance Logs</dt>
                <dd className="font-semibold text-slate-900">{store.attendance.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Leave Requests</dt>
                <dd className="font-semibold text-slate-900">{store.leaveRequests.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Documents</dt>
                <dd className="font-semibold text-slate-900">{store.documents.length}</dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
              <Button variant="secondary" className="w-full" onClick={handleExport}>
                <Download className="h-4 w-4" />
                Export Workspace Data (JSON)
              </Button>
              <Button
                variant="danger"
                className="w-full"
                onClick={() => setResetConfirmOpen(true)}
              >
                <RotateCcw className="h-4 w-4" />
                Reset Sample Data
              </Button>
            </div>
          </Card>
        </div>
      </form>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          showToast("Demo data restored", "info", "All records were reset to default seed data.");
        }}
        title="Reset sample data?"
        message="This will erase any employees, departments, leave decisions, or settings you edited and restore the original PeopleFlow sample dataset."
        confirmLabel="Reset Everything"
      />
    </div>
  );
}
