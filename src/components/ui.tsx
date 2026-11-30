import Link from "next/link";
import clsx from "clsx";
import type { LevelId } from "@/lib/content-types";

const LEVEL_STYLES: Record<LevelId, string> = {
  beginner: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
  intermediate: "bg-sky-500/10 text-sky-700 border-sky-500/30 dark:text-sky-300",
  advanced: "bg-violet-500/10 text-violet-700 border-violet-500/30 dark:text-violet-300",
  expert: "bg-rose-500/10 text-rose-700 border-rose-500/30 dark:text-rose-300",
};
export function LevelBadge({ level }: { level: LevelId }) {
  return <span className={clsx("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize", LEVEL_STYLES[level])}>{level}</span>;
}
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    GA: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    Beta: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
    Pilot: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30",
    Deprecated: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
    Mixed: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30",
  };
  const label = status === "Mixed" ? "GA + evolving terminology" : status;
  return <span className={clsx("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold", map[status])}>{label}</span>;
}
export function PageHeader({ eyebrow, title, children, actions }: { eyebrow?: string; title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          {actions}
        </div>
        {children && <div className="mt-3 max-w-3xl text-[15px] leading-relaxed muted">{children}</div>}
      </div>
    </div>
  );
}
export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx("mx-auto max-w-7xl px-4 sm:px-6", className)}>{children}</div>;
}
export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={clsx("h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}
export function SimBadge() {
  return <span className="chip border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">Simulated — runs in the academy, not in a Salesforce org</span>;
}
