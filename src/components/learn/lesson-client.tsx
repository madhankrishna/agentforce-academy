"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Bookmark, BookmarkCheck, CheckCircle2, Lock, NotebookPen } from "lucide-react";
import clsx from "clsx";
import { useProgress, useMounted, update, award, lessonEntry } from "@/lib/local-progress";

/** Tracks the visible section, saves it in this browser (resume), highlights the TOC. */
export function LessonTracker({ slug, sections }: { slug: string; sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState<string>(sections[0]?.id);
  const saved = useRef<string | null>(null);
  const params = useSearchParams();
  const progress = useProgress();
  const mounted = useMounted();

  useEffect(() => {
    const last = progress.lessons[slug]?.lastSection;
    if (mounted && params.get("resume") && last) document.getElementById(`s-${last}`)?.scrollIntoView({ behavior: "smooth" });
    // run once after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id.replace(/^s-/, ""));
    }, { rootMargin: "-20% 0px -70% 0px" });
    sections.forEach((s) => { const el = document.getElementById(`s-${s.id}`); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [sections]);

  useEffect(() => {
    if (!active || saved.current === active) return;
    const t = setTimeout(() => {
      saved.current = active;
      update((st) => {
        const e = lessonEntry(st, slug);
        st.lessons[slug] = { ...e, lastSection: active, updatedAt: new Date().toISOString() };
        return st;
      });
    }, 1200);
    return () => clearTimeout(t);
  }, [active, slug]);

  return (
    <nav aria-label="Lesson sections" className="text-[13px]">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider muted">In this lesson</p>
      <ol className="space-y-0.5 border-l border-[var(--border)]">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a href={`#s-${s.id}`} className={clsx("-ml-px block border-l-2 py-1 pl-3 transition", active === s.id ? "border-brand-600 font-semibold text-brand-700 dark:text-brand-300" : "border-transparent muted hover:text-[var(--text)]")}>
              <span className="mr-1.5 tabular-nums opacity-60">{i + 1}.</span>{s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function BookmarkButton({ href, title }: { href: string; title: string }) {
  const on = useProgress().bookmarks.some((b) => b.href === href);
  const mounted = useMounted();
  if (!mounted) return null;
  return (
    <button className="btn-secondary py-2" aria-pressed={on} onClick={() => update((st) => {
      st.bookmarks = on ? st.bookmarks.filter((b) => b.href !== href) : [...st.bookmarks, { href, title, at: new Date().toISOString() }];
      return st;
    })}>
      {on ? <BookmarkCheck size={16} className="text-brand-600" /> : <Bookmark size={16} />} {on ? "Bookmarked" : "Bookmark"}
    </button>
  );
}

export function NotesPanel({ slug }: { slug: string }) {
  const stored = useProgress().notes[slug] ?? "";
  const mounted = useMounted();
  const [body, setBody] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  if (!mounted) return null;
  const value = body ?? stored;
  return (
    <div className="card p-4">
      <label htmlFor="notes" className="mb-2 flex items-center gap-2 text-sm font-semibold"><NotebookPen size={15} /> My notes <span className="ml-auto text-[11px] font-normal muted">{state === "saving" ? "Saving…" : state === "saved" ? "Saved in this browser" : ""}</span></label>
      <textarea id="notes" className="input min-h-40 text-[13px]" value={value} placeholder="Private notes — saved only in this browser."
        onChange={(e) => {
          const v = e.target.value; setBody(v); setState("saving");
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => { update((st) => { st.notes[slug] = v; return st; }); setState("saved"); }, 600);
        }} />
    </div>
  );
}

/** Completion rule: every checkpoint passed AND assessment ≥ 70% (if the lesson has one). */
export function CompleteButton({ slug, checkpointIds, hasQuiz, nextHref, partSlugs }: {
  slug: string; checkpointIds: string[]; hasQuiz: boolean; nextHref?: string;
  partSlugs: { A: string[]; B: string[] };
}) {
  const progress = useProgress();
  const mounted = useMounted();
  const [reasons, setReasons] = useState<string[]>([]);
  if (!mounted) return null;
  const done = !!progress.lessons[slug]?.completedAt;

  function complete() {
    const e = lessonEntry(progress, slug);
    const r: string[] = [];
    const pending = checkpointIds.filter((c) => !e.passedChecks.includes(c));
    if (pending.length) r.push(`${pending.length} knowledge checkpoint(s) not yet passed`);
    const q = progress.quizzes[`lesson:${slug}`];
    if (hasQuiz && (!q || q.best / q.total < 0.7)) r.push("Practical assessment not yet passed (70% required)");
    setReasons(r);
    if (r.length) return;
    update((st) => {
      st.lessons[slug] = { ...lessonEntry(st, slug), completedAt: new Date().toISOString(), lastSection: "complete", updatedAt: new Date().toISOString() };
      award(st, "first-lesson");
      const doneSet = new Set(Object.entries(st.lessons).filter(([, v]) => v.completedAt).map(([k]) => k));
      if (partSlugs.A.every((s) => doneSet.has(s))) award(st, "data-foundations");
      if (partSlugs.B.every((s) => doneSet.has(s))) award(st, "agent-builder");
      return st;
    });
  }

  return (
    <div className="space-y-3">
      {done ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-emerald-500/10 p-4">
          <CheckCircle2 className="text-emerald-600" /> <strong>Lesson complete.</strong>
          {nextHref && <Link href={nextHref} className="btn-primary ml-auto py-2">Next lesson →</Link>}
        </div>
      ) : (
        <button className="btn-primary" onClick={complete}>Mark lesson complete</button>
      )}
      {reasons.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold"><Lock size={15} /> Not yet — complete these first:</p>
          <ul className="ml-6 mt-1 list-disc">{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

export function CheckpointStatusList({ slug, checkpoints }: { slug: string; checkpoints: { id: string; question: string }[] }) {
  const passed = useProgress().lessons[slug]?.passedChecks ?? [];
  return (
    <ul className="space-y-1.5 text-sm">
      {checkpoints.map((c) => (
        <li key={c.id} className="flex items-start gap-2">
          <span className={passed.includes(c.id) ? "text-emerald-600" : "muted"}>{passed.includes(c.id) ? "✔" : "○"}</span>
          <a href={`#cp-${c.id}`} className="hover:underline">{c.question.slice(0, 110)}{c.question.length > 110 ? "…" : ""}</a>
        </li>
      ))}
    </ul>
  );
}

export function ApproachTabs({ admin, developer, defaultTab }: { admin: React.ReactNode; developer: React.ReactNode; defaultTab: "admin" | "developer" }) {
  const [tab, setTab] = useState(defaultTab);
  return (
    <div>
      <div role="tablist" aria-label="Implementation approach" className="mb-4 inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1">
        {(["admin", "developer"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={clsx("rounded-lg px-4 py-1.5 text-sm font-semibold", tab === t ? "bg-[var(--surface)] shadow-sm" : "muted")}>
            {t === "admin" ? "Admin approach (declarative)" : "Developer approach (code)"}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === "admin" ? admin : developer}</div>
    </div>
  );
}
