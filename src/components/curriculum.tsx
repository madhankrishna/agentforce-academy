"use client";
import Link from "next/link";
import { CalendarClock, ArrowRight } from "lucide-react";
import type { CurriculumModule } from "@/lib/content-types";
import { LevelBadge } from "./ui";
import { DoneIcon, SlugsProgress } from "./progress-bits";

export function ModuleCard({ m }: { m: CurriculumModule }) {
  const full = m.lessons.filter((l) => l.status === "full");
  return (
    <Link href={`/modules/${m.id}`} className="card card-hover group flex flex-col p-5">
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">MODULE {String(m.number).padStart(2, "0")}</span>
        <span className="ml-auto"><LevelBadge level={m.level} /></span>
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-snug">{m.title}</h3>
      <p className="mt-1.5 flex-1 text-sm muted">{m.summary}</p>
      <div className="mt-4 flex items-center gap-3 text-xs muted">
        <span>{m.lessons.length} lessons</span>
        <span>·</span>
        <span>{full.length} interactive now</span>
        <ArrowRight size={14} className="ml-auto transition group-hover:translate-x-0.5" />
      </div>
      {full.length > 0 && <SlugsProgress slugs={full.map((l) => l.slug)} className="mt-3 h-1.5" />}
    </Link>
  );
}

export function LessonList({ m }: { m: CurriculumModule }) {
  return (
    <ol className="space-y-3">
      {m.lessons.map((l, i) => (
        <li key={l.slug}>
          {l.status === "full" ? (
            <Link href={`/lessons/${l.slug}`} className="card card-hover flex items-center gap-4 p-4">
              <DoneIcon slug={l.slug} size={24} />
              <div className="min-w-0 flex-1">
                <p className="text-xs muted">Lesson {m.number}.{i + 1}</p>
                <p className="font-semibold">{l.title}</p>
              </div>
              <LevelBadge level={l.level} />
              <span className="chip hidden border-brand-500/40 text-brand-700 sm:inline-flex dark:text-brand-300">Interactive</span>
            </Link>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border)] p-4">
              <div className="flex items-center gap-4">
                <CalendarClock className="shrink-0 muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs muted">Lesson {m.number}.{i + 1} · outline — full interactive lesson scheduled for a later milestone</p>
                  <p className="font-semibold">{l.title}</p>
                </div>
                <LevelBadge level={l.level} />
              </div>
              {l.objectives && <ul className="ml-10 mt-2 list-disc text-sm muted">{l.objectives.map((o) => <li key={o}>{o}</li>)}</ul>}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
