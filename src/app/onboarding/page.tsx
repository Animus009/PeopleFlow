"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Globe2,
  MailPlus,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Rocket,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { VideoGuideButton } from "@/components/guide/VideoGuideButton";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useRole } from "@/context/RoleContext";
import { useToast } from "@/context/ToastContext";
import { ROLE_DEFINITIONS } from "@/lib/rbac";
import { isValidEmail } from "@/lib/utils";
import type { PlatformRole } from "@/types/rbac";

const STEPS = [
  { id: 1, title: "Company Profile", icon: Building2 },
  { id: 2, title: "Country & Time Zone", icon: Globe2 },
  { id: 3, title: "Invite Team", icon: MailPlus },
  { id: 4, title: "Activate", icon: CheckCircle2 },
];

export default function OnboardingPage() {
  const { store, updateSettings } = usePeopleFlow();
  const { invitations, addInvitation, logAudit } = useRole();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState(store.settings.companyName);
  const [website, setWebsite] = useState(store.settings.website);
  const [headquarters, setHeadquarters] = useState(store.settings.headquarters);
  const [country, setCountry] = useState("United States");
  const [timezone, setTimezone] = useState(store.settings.defaultTimezone);

  // Invite form state
  const [invName, setInvName] = useState("");
  const [invEmail, setInvEmail] = useState("");
  const [invRole, setInvRole] = useState<Exclude<PlatformRole, "super_admin" | "technical_team">>("hr_admin");
  const [invDept, setInvDept] = useState(store.departments[0]?.name || "Engineering");
  const [invManager, setInvManager] = useState("Aarav Mehta");
  const [invOps, setInvOps] = useState(false);
  const [invError, setInvError] = useState("");

  const handleSaveProfile = () => {
    updateSettings({
      companyName: companyName.trim() || store.settings.companyName,
      website: website.trim(),
      headquarters: headquarters.trim(),
      defaultTimezone: timezone,
    });
    logAudit("Updated company onboarding profile", "company_settings", `${companyName} (${country}, ${timezone})`, "info");
    showToast("Company profile saved", "success", "Preferences stored for your workspace.");
    setStep(2);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInvError("");
    if (!invName.trim()) return setInvError("Full name is required");
    if (!isValidEmail(invEmail)) return setInvError("Enter a valid email address");

    addInvitation({
      fullName: invName.trim(),
      email: invEmail.trim().toLowerCase(),
      role: invRole,
      departmentName: invDept,
      managerName: invRole === "employee" || invRole === "manager" ? invManager : undefined,
      hrOperationsAccess: invRole === "hr_admin" ? invOps : invRole === "company_owner",
    });

    showToast("Invitation queued", "success", `Queued invitation for ${invEmail.trim()}.`);
    setInvName("");
    setInvEmail("");
    setInvOps(false);
  };

  return (
    <RoleGuard
      allowedRoles={["company_owner", "hr_admin"]}
      requiredResource="invitations"
      requiredAction="create"
      title="Onboarding Access Required"
    >
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Company Onboarding Wizard"
          description="Set up company profile, regional timezone, HR & employee invitations, and manager assignments."
          badge={<Badge variant="purple" dot>Step {step} of 4</Badge>}
          actions={<VideoGuideButton videoId="onboarding-wizard" />}
        />

        {/* Stepper */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = s.id === step;
            const complete = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? "border-violet-300 bg-violet-50/80 ring-2 ring-violet-500/15"
                    : complete
                      ? "border-emerald-200 bg-emerald-50/60"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? "bg-violet-600 text-white"
                      : complete
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Step {s.id}
                  </p>
                  <p className="text-xs font-bold text-slate-900">{s.title}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Step Content */}
        {step === 1 && (
          <Card>
            <CardHeader
              title="1. Company Profile Setup"
              description="Identity details displayed across your organization workspace"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-2xl">
              <Input label="Company Name" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              <Input label="Website" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <div className="sm:col-span-2">
                <Input label="Global Hubs / Headquarters" value={headquarters} onChange={(e) => setHeadquarters(e.target.value)} />
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={handleSaveProfile}>
                Save &amp; Continue <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader
              title="2. Country & Time Zone"
              description="Set default regional holidays, attendance cutoffs, and working week"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-2xl">
              <Select
                label="Primary Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                options={[
                  { value: "United States", label: "United States" },
                  { value: "India", label: "India" },
                  { value: "United Kingdom", label: "United Kingdom" },
                  { value: "Singapore", label: "Singapore" },
                  { value: "Germany", label: "Germany" },
                  { value: "Australia", label: "Australia" },
                ]}
              />
              <Select
                label="Default Time Zone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                options={[
                  { value: "UTC", label: "UTC" },
                  { value: "America/New_York", label: "America/New_York" },
                  { value: "Europe/London", label: "Europe/London" },
                  { value: "Asia/Kolkata", label: "Asia/Kolkata" },
                  { value: "Asia/Singapore", label: "Asia/Singapore" },
                ]}
              />
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="secondary" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button
                onClick={() => {
                  updateSettings({ defaultTimezone: timezone });
                  setStep(3);
                }}
              >
                Continue to Invitations <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader
                title="3. Invite HR, Managers & Staff"
                description="Assign roles, departments, managers, and HR Operations access"
              />
              <form onSubmit={handleInvite} className="space-y-3.5" noValidate>
                {invError && <p className="text-xs font-medium text-rose-600">{invError}</p>}
                <Input label="Full Name" required value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="e.g. Jordan Lee" />
                <Input label="Email Address (Gmail or company)" type="email" required value={invEmail} onChange={(e) => setInvEmail(e.target.value)} placeholder="jordan@gmail.com" />
                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label="Role"
                    value={invRole}
                    onChange={(e) => setInvRole(e.target.value as Exclude<PlatformRole, "super_admin" | "technical_team">)}
                    options={[
                      { value: "hr_admin", label: "HR Admin" },
                      { value: "manager", label: "Manager" },
                      { value: "employee", label: "Employee" },
                      { value: "company_owner", label: "Company Owner" },
                    ]}
                  />
                  <Select
                    label="Department"
                    value={invDept}
                    onChange={(e) => setInvDept(e.target.value)}
                    options={store.departments.map((d) => ({ value: d.name, label: d.name }))}
                  />
                </div>
                {(invRole === "employee" || invRole === "manager") && (
                  <Input
                    label="Assigned Manager"
                    value={invManager}
                    onChange={(e) => setInvManager(e.target.value)}
                  />
                )}
                {invRole === "hr_admin" && (
                  <label className="flex items-center gap-2 rounded-xl border border-fuchsia-200 bg-fuchsia-50/70 p-2.5 text-xs text-fuchsia-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={invOps}
                      onChange={(e) => setInvOps(e.target.checked)}
                      className="rounded border-fuchsia-300"
                    />
                    <span>Grant <strong>hr_operations</strong> specialist workspace access</span>
                  </label>
                )}
                <Button type="submit" className="w-full">
                  <MailPlus className="h-4 w-4" /> Send Invitation
                </Button>
              </form>
              <div className="mt-5 flex justify-between border-t border-slate-100 pt-4">
                <Button variant="secondary" size="sm" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
                <Button size="sm" onClick={() => setStep(4)}>
                  Review &amp; Activate <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader
                title={`Queued Invitations (${invitations.length})`}
                description="Tokenized invitations with 7-day expiry (stored in public.invitations when connected)"
              />
              <ul className="space-y-2.5 text-xs">
                {invitations.map((inv) => (
                  <li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/75 p-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">{inv.fullName}</span>
                        <Badge variant={ROLE_DEFINITIONS[inv.role].accent}>
                          {ROLE_DEFINITIONS[inv.role].shortLabel}
                        </Badge>
                        {inv.hrOperationsAccess && <Badge variant="purple">HR Ops</Badge>}
                      </div>
                      <p className="mt-0.5 text-slate-500">
                        {inv.email} · {inv.departmentName}
                        {inv.managerName ? ` · Manager: ${inv.managerName}` : ""}
                      </p>
                    </div>
                    <Badge variant={inv.status === "Accepted" ? "emerald" : inv.status === "Pending" ? "amber" : "coral"}>
                      {inv.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}

        {step === 4 && (
          <Card padding="lg" className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Rocket className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
              {companyName} is ready!
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
              Region: <strong>{country}</strong> ({timezone}) ·{" "}
              <strong>{invitations.filter((i) => i.status === "Pending").length}</strong> pending
              invitation(s) ready for email verification &amp; account activation.
            </p>
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
              <Badge variant="emerald" dot><UserCheck className="h-3 w-3" /> Email Verification Ready</Badge>
              <Badge variant="purple" dot>RLS Tenant Isolation Active</Badge>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Button variant="secondary" onClick={() => setStep(3)}>
                <ArrowLeft className="h-4 w-4" /> Back to Invites
              </Button>
              <Link href="/company/dashboard">
                <Button>
                  Go to Company Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </RoleGuard>
  );
}
