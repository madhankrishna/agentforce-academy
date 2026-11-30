"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useProgress, useMounted, streakOf } from "@/lib/local-progress";
import { ProgressBar } from "./ui";

type L = { slug: string; title: string };

function resumeOf(lessons: ReturnType<typeof useProgress>["lessons"]) {
  return Object.entries(lessons).filter(([, v]) => !v.completedAt && v.lastSection).sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))[0]?.[0];
}

export function StartButton({ firstSlug }: { firstSlug: string }) {
  const p = useProgress();
  const mounted = useMounted();
  const resume = mounted ? resumeOf(p.lessons) : undefined;
  return (
    <Link href={resume ? `/lessons/${resume}?resume=1` : `/lessons/${firstSlug}`} className="btn-primary px-5 py-3 text-[15px]">
      {resume ? "Resume learning" : "Start Learning"} <ArrowRight size={17} />
    </Link>
  );
}

export function HomeProgress({ sequence }: { sequence: L[] }) {
  const p = useProgress();
  const mounted = useMounted();
  const done = sequence.filter((l) => p.lessons[l.slug]?.completedAt).length;
  const pct = mounted && sequence.length ? Math.round((done / sequence.length) * 100) : 0;
  const resume = mounted ? resumeOf(p.lessons) : undefined;
  const resumeTitle = sequence.find((l) => l.slug === resume)?.title;
  return (
    <div className="card mt-6 p-6">
      <div className="flex items-end justify-between gap-3">
        <span className="text-4xl font-bold">{pct}%</span>
        <span className="text-right text-sm muted">{mounted ? done : 0}/{sequence.length} lessons · 🔥 {mounted ? streakOf(p.activityDays) : 0}-day streak</span>
      </div>
      <ProgressBar value={pct} className="mt-3" />
      <div className="mt-5 flex flex-wrap gap-2">
        {resume && <Link href={`/lessons/${resume}?resume=1`} className="btn-primary">Resume: {resumeTitle}</Link>}
        <Link href="/progress" className="btn-secondary">Open my progress</Link>
      </div>
      <p className="mt-3 text-xs muted">No account needed. Progress is saved only in this browser — nothing is sent to us.</p>
    </div>
  );
}
