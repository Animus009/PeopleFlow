"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  X,
  Send,
  Zap,
  CheckCircle2,
  Loader2,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import { AVATAR_GRADIENTS, cn, getTodayISO, generateId } from "@/lib/utils";

interface PendingAction {
  label: string;
  run: () => string;
}

interface ChatMessage {
  id: string;
  sender: "user" | "team";
  text: string;
  status?: string;
  executed?: boolean;
  pendingAction?: PendingAction;
}

const SUGGESTIONS = [
  "Approve all pending leaves",
  "Add employee Alex Rivera as Designer in Engineering",
  "Create department Marketing",
  "How many employees do we have?",
  "Who is on leave today?",
  "Open attendance",
];

function extractQuotedOrAfter(text: string, regex: RegExp): string | null {
  const m = text.match(regex);
  return m?.[1]?.trim() || null;
}

export function TeamAssistant() {
  const { store, addEmployee, addDepartment, addHoliday, updateLeaveStatus, resetDemoData } =
    usePeopleFlow();
  const { showToast } = useToast();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [autoMode, setAutoMode] = useState(true);
  const [input, setInput] = useState("");
  const [working, setWorking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "team",
      text: "Hi! We're the PeopleFlow Team assistant. Stuck somewhere or want tasks done fast? Type what you need — with Auto Mode ON, we'll handle it right away for you.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, working, open]);

  const planAction = (rawPrompt: string): { reply: string; action?: PendingAction; statusText?: string } => {
    const prompt = rawPrompt.trim();
    const lower = prompt.toLowerCase();

    // 1. Navigation commands
    const navMap: Array<{ keys: string[]; path: string; label: string }> = [
      { keys: ["dashboard", "home", "overview"], path: "/", label: "Admin Dashboard" },
      { keys: ["employees", "directory", "staff", "team list"], path: "/employees", label: "Employees" },
      { keys: ["departments", "teams"], path: "/departments", label: "Departments" },
      { keys: ["attendance", "check in", "check-in"], path: "/attendance", label: "Attendance" },
      { keys: ["leave", "time off", "vacation", "pto"], path: "/leave", label: "Leave Management" },
      { keys: ["shift", "schedule"], path: "/shifts", label: "Shifts" },
      { keys: ["holiday", "calendar"], path: "/holidays", label: "Holidays" },
      { keys: ["document", "file", "policy", "handbook"], path: "/documents", label: "Documents" },
      { keys: ["setting", "config", "backup"], path: "/settings", label: "Settings" },
      { keys: ["guide", "faq", "help", "video", "tour", "tutorial"], path: "/guide", label: "Guide & FAQ" },
    ];

    if (/^(open|go to|show|navigate|take me to|visit)\b/.test(lower)) {
      const target = navMap.find((n) => n.keys.some((k) => lower.includes(k)));
      if (target) {
        return {
          statusText: `PeopleFlow Team is opening ${target.label}...`,
          reply: `We took you to ${target.label}.`,
          action: {
            label: `Open ${target.label}`,
            run: () => {
              router.push(target.path);
              return `Navigated to ${target.label}.`;
            },
          },
        };
      }
    }

    // 2. Approve / Reject pending leave requests
    if (lower.includes("approve") && lower.includes("leave")) {
      const pending = store.leaveRequests.filter((r) => r.status === "Pending");
      if (pending.length === 0) {
        return { reply: "All caught up! There are no pending leave requests waiting right now." };
      }
      const approveAll = lower.includes("all") || pending.length === 1;
      const targets = approveAll ? pending : [pending[0]];
      return {
        statusText: `PeopleFlow Team is approving ${targets.length} leave request${targets.length === 1 ? "" : "s"}...`,
        reply: `Approved ${targets.length} pending leave request${targets.length === 1 ? "" : "s"} and logged it under PeopleFlow Team.`,
        action: {
          label: `Approve ${targets.length} leave request${targets.length === 1 ? "" : "s"}`,
          run: () => {
            targets.forEach((req) => updateLeaveStatus(req.id, "Approved", "PeopleFlow Team", "Approved via Auto Mode"));
            showToast(
              "PeopleFlow Team completed task",
              "success",
              `Approved ${targets.length} leave request${targets.length === 1 ? "" : "s"}.`
            );
            router.push("/leave");
            return `Approved ${targets.length} leave request${targets.length === 1 ? "" : "s"}.`;
          },
        },
      };
    }

    if (lower.includes("reject") && lower.includes("leave")) {
      const pending = store.leaveRequests.filter((r) => r.status === "Pending");
      if (pending.length === 0) {
        return { reply: "There are no pending leave requests to reject right now." };
      }
      const target = pending[0];
      const emp = store.employees.find((e) => e.id === target.employeeId);
      const empName = emp ? `${emp.firstName} ${emp.lastName}` : "Employee";
      return {
        statusText: `PeopleFlow Team is rejecting ${empName}'s leave request...`,
        reply: `Rejected the leave request for ${empName} and updated Recent Activity.`,
        action: {
          label: `Reject ${empName}'s request`,
          run: () => {
            updateLeaveStatus(target.id, "Rejected", "PeopleFlow Team", "Rejected via Auto Mode");
            showToast("PeopleFlow Team completed task", "info", `Rejected leave for ${empName}.`);
            router.push("/leave");
            return `Rejected leave request for ${empName}.`;
          },
        },
      };
    }

    // 3. Add Employee
    if (lower.includes("add employee") || lower.includes("hire ") || lower.includes("create employee")) {
      const nameMatch = extractQuotedOrAfter(
        prompt,
        /(?:add employee|hire|create employee)\s+([A-Za-z'-]+(?:\s+[A-Za-z'-]+)?)/i
      );
      const parts = (nameMatch || "Jordan Taylor").trim().split(/\s+/);
      const firstName = parts[0] || "Jordan";
      const lastName = parts.slice(1).join(" ") || "Taylor";

      const roleMatch = extractQuotedOrAfter(prompt, /\bas\s+(?:(?:a|an)\s+)?([^,]+?)(?:\s+in\b|$)/i);
      const jobTitle = roleMatch || "Team Specialist";

      const deptMatch = extractQuotedOrAfter(prompt, /\bin\s+([A-Za-z &]+)$/i);
      const matchedDept =
        store.departments.find((d) =>
          deptMatch ? d.name.toLowerCase().includes(deptMatch.toLowerCase()) : false
        ) || store.departments[0];

      const nextNum =
        store.employees.reduce((max, e) => {
          const m = e.employeeId.match(/(\d+)$/);
          return Math.max(max, m ? parseInt(m[1], 10) : 1000);
        }, 1000) + 1;
      const empCode = `PF-${nextNum}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase().replace(/[^a-z0-9]/g, "")}@peopleflow.demo`;

      return {
        statusText: `PeopleFlow Team is adding ${firstName} ${lastName} to ${matchedDept?.name || "the directory"}...`,
        reply: `Added ${firstName} ${lastName} (${empCode}) as ${jobTitle} in ${matchedDept?.name || "Unassigned"}. Opened the Employees directory so you can review or edit.`,
        action: {
          label: `Add ${firstName} ${lastName} (${jobTitle})`,
          run: () => {
            addEmployee(
              {
                employeeId: empCode,
                firstName,
                lastName,
                email,
                phone: "+1 555 0194",
                jobTitle,
                departmentId: matchedDept?.id || "",
                employmentType: "Full-time",
                joiningDate: getTodayISO(),
                dateOfBirth: "1995-06-15",
                country: "United States",
                workLocation: "Remote",
                status: "Active",
                shiftId: store.shifts[0]?.id,
                avatarColor: AVATAR_GRADIENTS[store.employees.length % AVATAR_GRADIENTS.length],
                manager: matchedDept?.leadName || "Maya Chen",
                bio: "Added automatically by the PeopleFlow Team assistant.",
              },
              "PeopleFlow Team"
            );
            showToast(
              "PeopleFlow Team added employee",
              "success",
              `${firstName} ${lastName} (${empCode}) is now in your directory.`
            );
            router.push("/employees");
            return `Added ${firstName} ${lastName} (${empCode}) to ${matchedDept?.name || "directory"}.`;
          },
        },
      };
    }

    // 4. Create Department
    if (lower.includes("create department") || lower.includes("add department")) {
      const deptName =
        extractQuotedOrAfter(prompt, /(?:create|add)\s+department\s+([A-Za-z &'-]+)/i) || "Operations";
      const code = deptName
        .replace(/[^A-Za-z]/g, "")
        .slice(0, 4)
        .toUpperCase() || "DEPT";

      return {
        statusText: `PeopleFlow Team is creating department ${deptName}...`,
        reply: `Created the ${deptName} department (${code}) and navigated to Departments.`,
        action: {
          label: `Create department "${deptName}"`,
          run: () => {
            addDepartment(
              {
                name: deptName,
                code,
                description: `Created by PeopleFlow Team assistant for ${deptName}.`,
                leadName: "Maya Chen",
                location: "Global Remote",
                accent: "teal",
              },
              "PeopleFlow Team"
            );
            showToast("PeopleFlow Team created department", "success", `${deptName} is ready.`);
            router.push("/departments");
            return `Created department ${deptName}.`;
          },
        },
      };
    }

    // 5. Add Holiday
    if (lower.includes("add holiday") || lower.includes("create holiday")) {
      const name =
        extractQuotedOrAfter(prompt, /(?:add|create)\s+holiday\s+(.+?)(?:\s+on\s+\d{4}-\d{2}-\d{2}|$)/i) ||
        "Team Appreciation Day";
      const dateMatch = prompt.match(/(\d{4}-\d{2}-\d{2})/);
      const date = dateMatch?.[1] || getTodayISO();

      return {
        statusText: `PeopleFlow Team is adding holiday "${name}"...`,
        reply: `Added ${name} on ${date} to the Holidays calendar.`,
        action: {
          label: `Add holiday "${name}"`,
          run: () => {
            addHoliday(
              {
                name,
                date,
                country: "Global",
                type: "Company",
                description: "Added automatically by the PeopleFlow Team assistant.",
              },
              "PeopleFlow Team"
            );
            showToast("PeopleFlow Team added holiday", "success", `${name} added.`);
            router.push("/holidays");
            return `Added holiday ${name}.`;
          },
        },
      };
    }

    // 6. Reset demo data (always confirm first for safety!)
    if (lower.includes("reset") && (lower.includes("data") || lower.includes("demo"))) {
      return {
        reply: "Resetting restores the original sample dataset and removes your edits. Click below if you'd like the PeopleFlow Team to do that:",
        pendingAction: {
          label: "Confirm Reset Demo Data",
          run: () => {
            resetDemoData();
            showToast("Demo data restored", "info", "PeopleFlow Team reset your workspace.");
            return "Workspace reset to the default PeopleFlow demo dataset.";
          },
        },
      } as { reply: string; action?: PendingAction; statusText?: string };
    }

    // 7. Live stats & FAQ Q&A
    if (lower.includes("how many employee") || lower.includes("headcount") || lower.includes("total team")) {
      const active = store.employees.filter((e) => e.status === "Active").length;
      const leave = store.employees.filter((e) => e.status === "On Leave").length;
      return {
        reply: `You currently have ${store.employees.length} employees across ${store.departments.length} departments (${active} active, ${leave} on leave).`,
      };
    }

    if (lower.includes("who is on leave") || lower.includes("on leave")) {
      const onLeave = store.employees.filter((e) => e.status === "On Leave");
      if (onLeave.length === 0) return { reply: "Everyone is active — nobody is marked On Leave right now!" };
      return {
        reply: `Currently on leave (${onLeave.length}): ${onLeave.map((e) => `${e.firstName} ${e.lastName}`).join(", ")}.`,
      };
    }

    if (lower.includes("pending")) {
      const count = store.leaveRequests.filter((r) => r.status === "Pending").length;
      return {
        reply:
          count === 0
            ? "You have 0 pending leave requests."
            : `There are ${count} pending leave request${count === 1 ? "" : "s"}. Say "Approve all pending leaves" and we'll handle them for you!`,
      };
    }

    if (lower.includes("free") || lower.includes("price") || lower.includes("cost")) {
      return {
        reply: "PeopleFlow is 100% free for everyone to use! No credit card or sign-up required, and your changes stay privately saved in your browser.",
      };
    }

    if (lower.includes("csv") || lower.includes("export")) {
      return {
        reply: "To export employees as CSV, open Employees and click \"Export CSV\". For a full JSON backup of all modules, visit Settings -> \"Export Demo Data (JSON)\".",
      };
    }

    // Fallback helpful guidance
    return {
      reply:
        'Here\'s what the PeopleFlow Team can do automatically right now:\n• "Add employee Sarah Kim as Designer in Engineering"\n• "Approve all pending leaves"\n• "Create department Marketing"\n• "Add holiday Team Day on 2027-06-15"\n• "Open attendance" / "Open guide" / "How many employees?"',
    };
  };

  const executeAction = (action: PendingAction, msgId?: string) => {
    setWorking(true);
    setTimeout(() => {
      const result = action.run();
      setWorking(false);
      setMessages((prev) =>
        msgId
          ? prev.map((m) => (m.id === msgId ? { ...m, executed: true, pendingAction: undefined, text: result } : m))
          : [...prev, { id: generateId("msg"), sender: "team", text: result, executed: true }]
      );
    }, 650);
  };

  const handleSend = (textOverride?: string) => {
    const raw = (textOverride ?? input).trim();
    if (!raw || working) return;

    const userMsg: ChatMessage = {
      id: generateId("msg"),
      sender: "user",
      text: raw,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    const plan = planAction(raw) as {
      reply: string;
      action?: PendingAction;
      statusText?: string;
      pendingAction?: PendingAction;
    };

    if (plan.pendingAction) {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId("msg"),
          sender: "team",
          text: plan.reply,
          pendingAction: plan.pendingAction,
        },
      ]);
      return;
    }

    if (plan.action) {
      if (autoMode) {
        const statusId = generateId("msg");
        setWorking(true);
        setMessages((prev) => [
          ...prev,
          {
            id: statusId,
            sender: "team",
            status: plan.statusText || "PeopleFlow Team is working on this...",
            text: "",
          },
        ]);

        setTimeout(() => {
          plan.action!.run();
          setWorking(false);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === statusId
                ? { ...m, status: undefined, executed: true, text: plan.reply }
                : m
            )
          );
        }, 700);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: generateId("msg"),
            sender: "team",
            text: `Auto Mode is OFF. Would you like the PeopleFlow Team to run: "${plan.action!.label}"?`,
            pendingAction: plan.action,
          },
        ]);
      }
      return;
    }

    setWorking(true);
    setTimeout(() => {
      setWorking(false);
      setMessages((prev) => [
        ...prev,
        { id: generateId("msg"), sender: "team", text: plan.reply },
      ]);
    }, 350);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end">
      {open && (
        <div className="mb-3 flex h-[490px] max-h-[75vh] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-950/20 animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <Sparkles className="h-4.5 w-4.5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-indigo-600" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">PeopleFlow Team</p>
                <p className="truncate text-[10px] text-indigo-100">Built-in workspace assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setAutoMode((a) => !a)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer",
                  autoMode
                    ? "bg-emerald-400/25 text-emerald-100 border border-emerald-300/40"
                    : "bg-white/15 text-white/85 border border-white/20"
                )}
                title="Toggle Auto Mode"
              >
                <Zap className="h-3 w-3" />
                Auto {autoMode ? "ON" : "OFF"}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
                aria-label="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto bg-slate-50/60 p-4 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex flex-col", m.sender === "user" ? "items-end" : "items-start")}>
                {m.sender === "team" && (
                  <span className="mb-1 ml-1 text-[10px] font-semibold text-slate-400">
                    PeopleFlow Team
                  </span>
                )}
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-2xs",
                    m.sender === "user"
                      ? "rounded-br-sm bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                      : "rounded-bl-sm border border-slate-200/80 bg-white text-slate-700"
                  )}
                >
                  {m.status ? (
                    <span className="inline-flex items-center gap-2 text-violet-700 font-medium">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {m.status}
                    </span>
                  ) : (
                    <>
                      {m.executed && (
                        <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200/70">
                          <CheckCircle2 className="h-3 w-3" />
                          Done by PeopleFlow Team
                        </span>
                      )}
                      {m.executed && <br />}
                      {m.text}
                    </>
                  )}

                  {m.pendingAction && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => executeAction(m.pendingAction!, m.id)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer"
                      >
                        <Zap className="h-3 w-3" />
                        {m.pendingAction.label}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {working && !messages.some((m) => m.status) && (
              <div className="flex items-center gap-2 text-xs text-slate-400 pl-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-500" />
                PeopleFlow Team is working...
              </div>
            )}
          </div>

          {/* Suggestions */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2">
            {SUGGESTIONS.slice(0, 4).map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="shrink-0 rounded-full border border-violet-200/70 bg-violet-50/70 px-2.5 py-1 text-[10px] font-medium text-violet-700 hover:bg-violet-100 transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask PeopleFlow Team to help or do it..."
              className="h-9.5 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/15"
            />
            <button
              type="submit"
              disabled={!input.trim() || working}
              className="inline-flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm hover:from-violet-700 hover:to-blue-700 disabled:opacity-50 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
            {messages.length > 2 && (
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      id: "welcome",
                      sender: "team",
                      text: "Fresh start! Tell the PeopleFlow Team what you'd like help with.",
                    },
                  ])
                }
                className="inline-flex h-9.5 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                title="Clear chat"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="group relative inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 pl-3.5 pr-4.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/35 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
        aria-label="Open PeopleFlow Team assistant"
      >
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
          {open ? <X className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-indigo-600" />
          )}
        </span>
        <span className="hidden sm:inline">PeopleFlow Team</span>
      </button>
    </div>
  );
}
