"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VIDEO_LIBRARY, type VideoCourse } from "@/data/videoLibrary";

export function ExplainerPlayer({
  course = VIDEO_LIBRARY[0],
  autoPlay = true,
  compact = false,
  onComplete,
}: {
  course?: VideoCourse;
  autoPlay?: boolean;
  compact?: boolean;
  onComplete?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0);
  const [voiceOn, setVoiceOn] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);

  const scenes = course.scenes;
  const scene = scenes[index] || scenes[0];

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Trigger optional browser voice narration when scene changes while playing
  useEffect(() => {
    if (!playing || !voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(scene.narration);
    utterance.rate = speed;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
    return () => stopSpeech();
  }, [playing, voiceOn, scene.narration, speed, stopSpeech]);

  // Ensure speech stops cleanly on unmount
  useEffect(() => () => stopSpeech(), [stopSpeech]);

  // Scene timeline progress
  useEffect(() => {
    if (!playing) return;
    const stepMs = 100;
    const effectiveSec = scene.durationSec / speed;
    const increment = (stepMs / (effectiveSec * 1000)) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          if (index < scenes.length - 1) {
            setIndex((i) => i + 1);
            return 0;
          } else {
            setPlaying(false);
            onComplete?.();
            return 100;
          }
        }
        return prev + increment;
      });
    }, stepMs);

    return () => clearInterval(timer);
  }, [playing, index, scene.durationSec, scenes.length, speed, onComplete]);

  const goTo = (nextIdx: number) => {
    stopSpeech();
    setIndex(Math.max(0, Math.min(scenes.length - 1, nextIdx)));
    setProgress(0);
  };

  const handleRestart = () => {
    stopSpeech();
    setIndex(0);
    setProgress(0);
    setPlaying(true);
  };

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 text-white shadow-2xl shadow-slate-900/20">
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-900/90 px-4 py-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90 shrink-0" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90 shrink-0" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90 shrink-0" />
          <span className="ml-2 truncate text-[11px] font-semibold text-slate-200">
            {course.title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-medium text-slate-400">{course.durationLabel}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                playing ? "bg-emerald-400 animate-pulse" : "bg-slate-400"
              )}
            />
            {index + 1} / {scenes.length}
          </span>
        </div>
      </div>

      {/* Main Animated Stage */}
      <div
        key={scene.id}
        className={cn(
          "relative overflow-hidden bg-gradient-to-br transition-all duration-500 px-6 sm:px-8 animate-fade-in",
          scene.gradient,
          compact ? "py-7" : "py-10"
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-30" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-3xl animate-aurora" />

        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
              {scene.tag}
            </span>
            <h3
              className={cn(
                "font-display font-extrabold tracking-tight text-white",
                compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
              )}
            >
              {scene.title}
            </h3>
            <p className="text-sm leading-relaxed text-white/90 max-w-2xl">{scene.description}</p>
            <ul className="flex flex-wrap gap-2 pt-1">
              {scene.highlights.map((h) => (
                <li
                  key={h}
                  className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-2.5">
            {scene.stats.map((st, idx) => (
              <div
                key={st.label}
                className="rounded-2xl border border-white/20 bg-white/12 p-3.5 text-center backdrop-blur-xl shadow-lg animate-float-slow"
                style={{ animationDelay: `${idx * 0.25}s` }}
              >
                <p className="font-display text-lg sm:text-xl font-extrabold text-white tabular-nums">
                  {st.value}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-white/80">{st.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Subtitles / Caption Bar */}
        <div className="relative z-10 mt-6 rounded-xl bg-black/35 px-4 py-2 text-center text-xs text-white/95 backdrop-blur-md">
          {scene.caption}
        </div>
      </div>

      {/* Controls & Progress Timeline */}
      <div className="bg-slate-900 px-4 py-3 space-y-3">
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))` }}
        >
          {scenes.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goTo(i)}
              aria-label={`Jump to scene ${i + 1}: ${s.title}`}
              className="group h-1.5 w-full overflow-hidden rounded-full bg-white/15 cursor-pointer"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-teal-300 transition-all duration-100"
                style={{
                  width: i < index ? "100%" : i === index ? `${progress}%` : "0%",
                }}
              />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              aria-label="Previous scene"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => goTo(index + 1)}
              disabled={index === scenes.length - 1}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              aria-label="Next scene"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={handleRestart}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>
            <button
              onClick={() => {
                setVoiceOn((v) => !v);
                if (!voiceOn && !playing) setPlaying(true);
              }}
              className={cn(
                "inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer",
                voiceOn
                  ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                  : "border-white/10 text-slate-300 hover:bg-white/10"
              )}
              title="Toggle browser voice narration"
            >
              {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {voiceOn ? "Voice ON" : "Voice OFF"}
            </button>
            <button
              onClick={cycleSpeed}
              className="inline-flex h-8 items-center rounded-lg border border-white/10 px-2 text-[11px] font-mono text-slate-300 hover:bg-white/10 cursor-pointer"
              title="Change playback speed"
            >
              {speed}x
            </button>
          </div>

          <Link
            href={course.routeHref}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/20 transition-colors"
          >
            {course.routeLabel}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
