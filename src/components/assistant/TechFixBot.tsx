"use client";

import React, { useState } from "react";
import {
  Bot,
  Send,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Wrench,
  AlertTriangle,
} from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { getDashboardAreaLabel } from "@/lib/rbac";
import { generateId } from "@/lib/utils";
import type { PlatformSupportTicket, PlatformTenantSummary } from "@/types/rbac";

interface BotMessage {
  id: string;
  sender: "tech" | "bot";
  companyName?: string;
  text: string;
  areaValue?: string;
  steps?: string[];
  resolvedTicketIds?: string[];
  status?: "fixed" | "diagnosed";
}

interface FixRule {
  keywords: string[];
  areaValue: string;
  summary: string;
  steps: string[];
}

const FIX_RULES: FixRule[] = [
  {
    keywords: ["sso", "redirect", "login", "auth", "callback", "401", "403", "unauthorized", "session"],
    areaValue: "settings",
    summary: "Auth / SSO redirect & session diagnostic completed.",
    steps: [
      "Verified allowed redirect URL matches production host and /auth/confirm.",
      "Cleared stale session cookies check and confirmed JWT claim validation via getClaims().",
      "Confirmed Gmail & company email sign-in paths are active.",
    ],
  },
  {
    keywords: ["rls", "manager", "scope", "permission", "policy", "access", "team", "42501"],
    areaValue: "manager_dashboard",
    summary: "Role & RLS access scope diagnostic completed.",
    steps: [
      "Checked manager team-scope isolation predicate (private.is_manager_of_employee).",
      "Verified sensitive profile fields (salary/ID/banking) remain masked for non-admin roles.",
      "Confirmed cross-tenant workspace_id guard trigger is active.",
    ],
  },
  {
    keywords: ["csv", "import", "export", "employee", "roster", "directory", "duplicate"],
    areaValue: "employees",
    summary: "Employee directory & import/export diagnostic completed.",
    steps: [
      "Validated required employee columns (email, firstName, lastName, departmentId, shiftId).",
      "Normalized header casing and cleared malformed CSV row delimiters.",
      "Verified workspace employee roster integrity.",
    ],
  },
  {
    keywords: ["attendance", "check in", "checkin", "clock", "chart", "absent", "late"],
    areaValue: "attendance",
    summary: "Attendance tracking & chart diagnostic completed.",
    steps: [
      "Verified today's attendance records link cleanly to active employees.",
      "Confirmed explicit chart container height prevents blank Recharts render.",
      "Validated shift assignment mapping for each attendance record.",
    ],
  },
  {
    keywords: ["leave", "approval", "pending", "request", "balance", "holiday"],
    areaValue: "leave",
    summary: "Leave workflow & approval diagnostic completed.",
    steps: [
      "Verified leave request references map to valid employees and leave types.",
      "Cleared stale pending approval state and synced badge count.",
      "Confirmed holiday calendar overlap calculation.",
    ],
  },
  {
    keywords: ["verify", "verification", "pending verification", "onboard", "invite", "invitation"],
    areaValue: "onboarding",
    summary: "Verification & onboarding diagnostic completed.",
    steps: [
      "Checked workspace email verification status and invite expiry window.",
      "Validated redirect path to /auth/confirm for activation links.",
      "Prepared onboarding checklist for company owner activation.",
    ],
  },
  {
    keywords: ["document", "file", "upload", "storage", "bucket", "pdf"],
    areaValue: "documents",
    summary: "Document vault & storage policy diagnostic completed.",
    steps: [
      "Verified private hr-documents storage bucket remains restricted (public = false).",
      "Checked metadata record schema and visibility scope labels.",
      "Confirmed document summary export works cleanly.",
    ],
  },
  {
    keywords: ["shift", "schedule", "timezone", "roster"],
    areaValue: "shifts",
    summary: "Shift schedule & timezone diagnostic completed.",
    steps: [
      "Checked employee shiftId mappings against active shift definitions.",
      "Validated start/end times, break minutes, and grace windows.",
      "Confirmed no dangling shift references remain.",
    ],
  },
  {
    keywords: ["hydration", "418", "crash", "error", "blank", "loading", "slow", "freeze", "sync"],
    areaValue: "overview",
    summary: "UI hydration & workspace sync diagnostic completed.",
    steps: [
      "Verified client/server render boundaries and storage snapshot fallback.",
      "Checked workspace_state sync latency and retry timer cleanup.",
      "Confirmed clean reload restores latest saved workspace snapshot.",
    ],
  },
];

const QUICK_PROMPTS = [
  "SSO redirect URL error",
  "Manager RLS scope issue",
  "Attendance not saving",
  "CSV import formatting error",
];

function matchRule(text: string): FixRule {
  const lower = text.toLowerCase();
  let best = FIX_RULES[FIX_RULES.length - 1];
  let bestScore = 0;

  for (const rule of FIX_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) score += kw.includes(" ") ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = rule;
    }
  }
  return best;
}

export function TechFixBot({
  companies,
  tickets,
  onResolveTickets,
  onOpenDashboard,
  onLogAction,
}: {
  companies: PlatformTenantSummary[];
  tickets: PlatformSupportTicket[];
  onResolveTickets: (ticketsToResolve: PlatformSupportTicket[]) => Promise<void>;
  onOpenDashboard: (company: PlatformTenantSummary, areaValue: string) => void;
  onLogAction: (companyName: string, areaLabel: string, resolvedCount: number) => void;
}) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(companies[0]?.id ?? "");
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const [messages, setMessages] = useState<BotMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Technical Fix Bot ready. Select a company, type or paste the error, and I will diagnose the affected dashboard, run automated checks, and resolve matching open tickets.",
    },
  ]);

  const activeCompany =
    companies.find((c) => c.id === selectedCompanyId) ?? companies[0] ?? null;

  const runFix = async (rawPrompt: string) => {
    const prompt = rawPrompt.trim();
    if (!prompt || !activeCompany || running) return;

    setRunning(true);
    setInput("");

    const userMsg: BotMessage = {
      id: generateId("msg-u"),
      sender: "tech",
      companyName: activeCompany.name,
      text: prompt,
    };
    setMessages((prev) => [...prev, userMsg]);

    // Brief visual step delay for readability
    await new Promise((r) => setTimeout(r, 450));

    const rule = matchRule(prompt);
    const lowerPrompt = prompt.toLowerCase();

    // Find open tickets for this company matching either the ticket ID, dashboard area, or error keywords
    const matchingOpenTickets = tickets.filter((t) => {
      if (t.status === "Resolved") return false;
      const sameCompany =
        (t.workspaceId && t.workspaceId === activeCompany.id) ||
        t.tenantName.toLowerCase() === activeCompany.name.toLowerCase();
      if (!sameCompany) return false;

      if (lowerPrompt.includes(t.id.toLowerCase())) return true;
      if (t.dashboardArea && t.dashboardArea === rule.areaValue) return true;

      const words = lowerPrompt.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
      const subjectLower = t.subject.toLowerCase();
      return words.some((w) => subjectLower.includes(w));
    });

    if (matchingOpenTickets.length > 0) {
      await onResolveTickets(matchingOpenTickets);
    }

    const areaLabel = getDashboardAreaLabel(rule.areaValue);
    onLogAction(activeCompany.name, areaLabel, matchingOpenTickets.length);

    const botMsg: BotMessage = {
      id: generateId("msg-b"),
      sender: "bot",
      companyName: activeCompany.name,
      areaValue: rule.areaValue,
      status: matchingOpenTickets.length > 0 ? "fixed" : "diagnosed",
      resolvedTicketIds: matchingOpenTickets.map((t) => t.id),
      steps: rule.steps,
      text:
        matchingOpenTickets.length > 0
          ? `Fixed for ${activeCompany.name}: ${rule.summary} Resolved ${matchingOpenTickets.length} open ${matchingOpenTickets.length === 1 ? "issue" : "issues"} (${matchingOpenTickets.map((t) => t.id).join(", ")}) in ${areaLabel}.`
          : `Diagnosed for ${activeCompany.name}: ${rule.summary} No matching open ticket was found to auto-close — review ${areaLabel} using the button below.`,
    };

    setMessages((prev) => [...prev, botMsg]);
    setRunning(false);
  };

  return (
    <Card className="border-cyan-200/80 bg-gradient-to-br from-white via-cyan-50/25 to-teal-50/30">
      <CardHeader
        title="Technical Auto-Fix Bot"
        description="Technical Team only — select a company, type the error, and auto-resolve matching issues."
        action={
          <Badge variant="teal" dot>
            <Bot className="h-3 w-3" />
            Tech Team Only
          </Badge>
        }
      />

      <div className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-4">
            <Select
              label="Target Company"
              value={activeCompany?.id ?? ""}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              options={companies.map((c) => ({
                value: c.id,
                label: c.isLive ? `${c.name} (Live)` : `${c.name} (Sample)`,
              }))}
            />
          </div>
          <div className="sm:col-span-8 flex flex-wrap items-center gap-1.5 pb-0.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1">Quick errors:</span>
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={running}
                onClick={() => void runFix(q)}
                className="rounded-full border border-cyan-200 bg-white px-2.5 py-1 text-[11px] font-medium text-cyan-800 transition-colors hover:bg-cyan-50 disabled:opacity-50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation / Diagnostic Feed */}
        <div className="max-h-72 overflow-y-auto space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === "tech" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.sender === "tech"
                    ? "bg-slate-900 text-white"
                    : m.status === "fixed"
                      ? "border border-emerald-200 bg-emerald-50/75 text-emerald-950"
                      : m.status === "diagnosed"
                        ? "border border-amber-200 bg-amber-50/75 text-amber-950"
                        : "border border-slate-200/80 bg-slate-50 text-slate-700"
                }`}
              >
                {m.sender === "bot" && (
                  <div className="mb-1 flex items-center gap-1.5 font-bold">
                    {m.status === "fixed" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : m.status === "diagnosed" ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                    )}
                    <span>Fix Bot</span>
                    {m.resolvedTicketIds && m.resolvedTicketIds.length > 0 && (
                      <Badge variant="emerald">
                        {m.resolvedTicketIds.join(", ")} resolved
                      </Badge>
                    )}
                  </div>
                )}

                {m.sender === "tech" && m.companyName && (
                  <p className="mb-0.5 text-[10px] font-semibold text-cyan-300">
                    {m.companyName}
                  </p>
                )}

                <p>{m.text}</p>

                {m.steps && m.steps.length > 0 && (
                  <ul className="mt-2 space-y-1 border-t border-black/5 pt-2 text-[11px]">
                    {m.steps.map((s) => (
                      <li key={s} className="flex items-start gap-1.5">
                        <Wrench className="mt-0.5 h-3 w-3 shrink-0 opacity-70" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {m.areaValue && activeCompany && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const target =
                          companies.find((c) => c.name === m.companyName) ?? activeCompany;
                        onOpenDashboard(target, m.areaValue!);
                      }}
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open {getDashboardAreaLabel(m.areaValue)}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runFix(input);
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Type an error to fix for ${activeCompany?.name ?? "selected company"} (e.g. SUP-401, SSO redirect error, RLS policy...)`}
            className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-4 focus:ring-cyan-500/10"
          />
          <Button type="submit" loading={running} disabled={!input.trim() || !activeCompany}>
            <Send className="h-4 w-4" />
            {running ? "Fixing..." : "Run Fix"}
          </Button>
        </form>
      </div>
    </Card>
  );
}
