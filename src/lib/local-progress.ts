"use client";
/**
 * Learner progress stored ONLY in this browser (localStorage).
 * Nothing is sent to a server or database. Clearing browser data, or using
 * another browser/device, starts fresh. Learners can export/import a backup file.
 */
import { useEffect, useState, useSyncExternalStore } from "react";

export interface ProgressState {
  version: 1;
  lessons: Record<string, { lastSection?: string; passedChecks: string[]; completedAt?: string; updatedAt: string }>;
  quizzes: Record<string, { best: number; total: number; last: number; at: string }>;
  exercises: Record<string, { passed: boolean; score: number; at: string }>;
  notes: Record<string, string>;
  bookmarks: { href: string; title: string; at: string }[];
  projectTasks: string[];
  activityDays: string[];
  achievements: Record<string, string>;
  lastBackupAt?: string;
}

const KEY = "academy-progress-v1";
const EMPTY: ProgressState = { version: 1, lessons: {}, quizzes: {}, exercises: {}, notes: {}, bookmarks: [], projectTasks: [], activityDays: [], achievements: {} };

export const ACHIEVEMENTS: Record<string, { title: string; description: string; icon: string }> = {
  "first-lesson": { title: "First Steps", description: "Completed your first lesson", icon: "🚀" },
  "first-checkpoint": { title: "Thinking Out Loud", description: "Passed your first knowledge checkpoint", icon: "💡" },
  "perfect-quiz": { title: "Flawless", description: "Scored 100% on a lesson assessment", icon: "🎯" },
  "persistence": { title: "Persistence", description: "Passed a checkpoint after a retry", icon: "🔁" },
  "data-foundations": { title: "Data Foundations", description: "Completed every Data 360 lesson", icon: "🧱" },
  "agent-builder": { title: "Agent Builder", description: "Completed every Agentforce lesson", icon: "🤖" },
  "code-reviewer": { title: "Code Reviewer", description: "Passed an Apex code-review exercise", icon: "🧪" },
  "sql-analyst": { title: "SQL Analyst", description: "Solved a SQL lab with the exact expected result", icon: "📊" },
  "streak-3": { title: "On a Roll", description: "3-day learning streak", icon: "🔥" },
  "streak-7": { title: "Habit Formed", description: "7-day learning streak", icon: "🏆" },
  "project-phase-1": { title: "Data Architect in Training", description: "Completed Phase 1 of the Retail project", icon: "🗂️" },
};

let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    cache = { ...EMPTY };
  }
  return cache!;
}

let persistAsked = false;
/** Ask the browser to keep this site's storage (reduces automatic clean-up, e.g. on Safari or low disk). */
export async function requestPersistence(): Promise<boolean | null> {
  try {
    if (typeof navigator === "undefined" || !navigator.storage?.persist) return null;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}
export async function isPersisted(): Promise<boolean | null> {
  try {
    if (typeof navigator === "undefined" || !navigator.storage?.persisted) return null;
    return await navigator.storage.persisted();
  } catch {
    return null;
  }
}

function write(next: ProgressState) {
  cache = next;
  if (!persistAsked) { persistAsked = true; void requestPersistence(); }
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full or blocked — keep in memory */ }
  listeners.forEach((l) => l());
}

export function update(fn: (s: ProgressState) => ProgressState) {
  const today = new Date().toISOString().slice(0, 10);
  let next = fn(structuredClone(read()));
  if (!next.activityDays.includes(today)) next = { ...next, activityDays: [...next.activityDays, today].slice(-400) };
  const s = streakOf(next.activityDays);
  if (s >= 3) next.achievements["streak-3"] ??= today;
  if (s >= 7) next.achievements["streak-7"] ??= today;
  write(next);
}

export function award(s: ProgressState, key: string) {
  if (ACHIEVEMENTS[key]) s.achievements[key] ??= new Date().toISOString();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

/** React hook: current progress (EMPTY during server render, real data after hydration). */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** True after the component has mounted in the browser (avoids hydration flicker). */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export function streakOf(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}

export function lessonEntry(s: ProgressState, slug: string) {
  return s.lessons[slug] ?? { passedChecks: [], updatedAt: new Date().toISOString() };
}

export function exportProgress() {
  const next = { ...read(), lastBackupAt: new Date().toISOString() };
  write(next);
  const blob = new Blob([JSON.stringify(next, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function importProgress(text: string) {
  const parsed = JSON.parse(text);
  if (!parsed || parsed.version !== 1 || typeof parsed.lessons !== "object") throw new Error("Not an academy progress file");
  write({ ...EMPTY, ...parsed });
}

export function resetProgress() {
  write({ ...EMPTY });
}
