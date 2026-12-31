"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { X, ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { ExplainerPlayer } from "./ExplainerPlayer";
import { Button } from "@/components/ui/Button";

const WELCOME_KEY = "pf_welcome_seen_v1";

function subscribeSeen(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("pf-welcome-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pf-welcome-change", callback);
  };
}

function getSeenSnapshot() {
  try {
    return window.localStorage.getItem(WELCOME_KEY) === "1";
  } catch {
    return true;
  }
}

export function WelcomeTourModal() {
  const seen = useSyncExternalStore(subscribeSeen, getSeenSnapshot, () => true);
  const [dismissed, setDismissed] = useState(false);

  if (seen || dismissed) return null;

  const markSeen = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(WELCOME_KEY, "1");
      window.dispatchEvent(new Event("pf-welcome-change"));
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to PeopleFlow"
    >
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
        onClick={markSeen}
      />
      <div className="relative z-10 my-auto w-full max-w-4xl rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xl animate-fade-in">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 border border-violet-200/80">
              <Sparkles className="h-3 w-3" />
              First-Time Tour
            </span>
            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              Welcome to PeopleFlow!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Watch this quick interactive walkthrough to see how every module and the{" "}
              <strong className="text-slate-700">PeopleFlow Team</strong> assistant work.
            </p>
          </div>
          <button
            onClick={markSeen}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close welcome tour"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ExplainerPlayer autoPlay={true} compact={true} />

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/guide"
            onClick={markSeen}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Open Full Guide &amp; FAQ
          </Link>
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={markSeen}>
              Skip Tour
            </Button>
            <Button onClick={markSeen}>
              Start Using PeopleFlow
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
