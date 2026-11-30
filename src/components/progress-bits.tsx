"use client";
import { CheckCircle2, Circle } from "lucide-react";
import { useProgress, useMounted } from "@/lib/local-progress";
import { ProgressBar } from "./ui";

export function useCompleted(): Set<string> {
  const p = useProgress();
  return new Set(Object.entries(p.lessons).filter(([, v]) => v.completedAt).map(([k]) => k));
}

/** Check / circle icon for a lesson, from this browser's progress. */
export function DoneIcon({ slug, size = 20 }: { slug: string; size?: number }) {
  const done = useCompleted().has(slug);
  const mounted = useMounted();
  return mounted && done ? <CheckCircle2 size={size} className="shrink-0 text-emerald-600" aria-label="Completed" /> : <Circle size={size} className="shrink-0 muted" aria-hidden />;
}

/** Progress bar + optional label over a set of lesson slugs. */
export function SlugsProgress({ slugs, className, label }: { slugs: string[]; className?: string; label?: boolean }) {
  const done = useCompleted();
  const mounted = useMounted();
  const pct = mounted && slugs.length ? Math.round((slugs.filter((s) => done.has(s)).length / slugs.length) * 100) : 0;
  return (
    <>
      <ProgressBar value={pct} className={className} />
      {label && <span className="mt-1 block text-xs">{pct}% complete (saved in this browser)</span>}
    </>
  );
}
