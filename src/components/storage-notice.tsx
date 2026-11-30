"use client";
import { useEffect, useState } from "react";
import { ShieldCheck, HardDrive, Download, AlertTriangle, Info } from "lucide-react";
import clsx from "clsx";
import { useProgress, useMounted, exportProgress, isPersisted, requestPersistence } from "@/lib/local-progress";

const DAY = 86_400_000;

function relative(iso?: string) {
  if (!iso) return "never";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/** Explains where progress lives, shows its protection status and nudges learners to back up. */
export function StorageNotice() {
  const p = useProgress();
  const mounted = useMounted();
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => { void isPersisted().then(setPersisted); }, []);
  if (!mounted) return null;

  const hasProgress = Object.keys(p.lessons).length + Object.keys(p.quizzes).length + p.projectTasks.length > 0;
  const stale = !p.lastBackupAt || Date.now() - new Date(p.lastBackupAt).getTime() > 14 * DAY;
  const remind = hasProgress && stale;

  return (
    <section aria-label="Where your progress is saved"
      className={clsx("overflow-hidden rounded-2xl border", remind ? "border-amber-400/50 bg-gradient-to-r from-amber-400/10 via-amber-400/5 to-transparent" : "border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent")}>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <span className={clsx("inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", remind ? "bg-amber-500/15 text-amber-600" : "bg-emerald-500/15 text-emerald-600")}>
          {remind ? <AlertTriangle size={24} /> : <ShieldCheck size={24} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">{remind ? "Back up your progress" : "Your progress is saved on this device"}</h2>
          <p className="mt-1 text-sm muted">
            {remind
              ? "Progress lives only in this browser. Download a backup so you don't lose it if browser data is cleared or you switch devices."
              : "No account needed — everything stays private in this browser. It survives closing the browser and restarting your computer."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="chip"><HardDrive size={12} /> This browser only</span>
            {persisted === true && <span className="chip border-emerald-500/40 text-emerald-700 dark:text-emerald-300"><ShieldCheck size={12} /> Protected from automatic clean-up</span>}
            {persisted === false && (
              <button className="chip border-amber-500/40 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300" onClick={async () => setPersisted(await requestPersistence())}>
                <Info size={12} /> Browser may clear it — tap to protect
              </button>
            )}
            <span className="chip">Last backup: {relative(p.lastBackupAt)}</span>
          </div>
        </div>
        <button onClick={exportProgress} className={clsx("btn shrink-0", remind ? "bg-amber-500 text-white hover:bg-amber-600" : "btn-secondary")}>
          <Download size={16} /> {remind ? "Back up now" : "Export backup"}
        </button>
      </div>
      <details className="border-t border-[var(--border)] px-5 py-3 text-sm">
        <summary className="cursor-pointer font-medium">When could progress be lost?</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 muted">
          <li><strong>Private / incognito windows</strong> — everything is erased when the window closes.</li>
          <li><strong>Clearing browser data</strong> (cookies and site data).</li>
          <li><strong>Another browser or device</strong> — each keeps its own copy. Use <em>Export</em> here and <em>Import</em> there.</li>
          <li><strong>Safari</strong> may remove data for sites you haven't opened in about 7 days.</li>
        </ul>
      </details>
    </section>
  );
}

/** Compact one-line version for lesson pages and the homepage. */
export function StorageHint() {
  const p = useProgress();
  const mounted = useMounted();
  if (!mounted) return <p className="text-xs muted">Your progress is saved only in this browser — no account needed.</p>;
  const hasProgress = Object.keys(p.lessons).length > 0;
  const stale = !p.lastBackupAt || Date.now() - new Date(p.lastBackupAt).getTime() > 14 * DAY;
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-xs muted">
      <ShieldCheck size={13} className="text-emerald-600" /> Saved privately in this browser.
      {hasProgress && stale && <> <a href="/progress" className="font-medium text-amber-700 underline dark:text-amber-300">Back up your progress</a></>}
    </p>
  );
}
