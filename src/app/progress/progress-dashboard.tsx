"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Flame, Bookmark, PlayCircle, Download, Upload, Trash2 } from "lucide-react";
import { useProgress, useMounted, streakOf, ACHIEVEMENTS, exportProgress, importProgress, resetProgress } from "@/lib/local-progress";
import { ProgressBar, LevelBadge } from "@/components/ui";

type L = { slug: string; title: string; level: "beginner" | "intermediate" | "advanced" | "expert" };
const LEVELS = ["beginner", "intermediate", "advanced", "expert"] as const;

export function ProgressDashboard({ sequence, projectTasks }: { sequence: L[]; projectTasks: string[] }) {
  const p = useProgress();
  const mounted = useMounted();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  if (!mounted) return <div className="h-64 animate-pulse rounded-2xl bg-[var(--surface-2)]" />;

  const done = new Set(Object.entries(p.lessons).filter(([, v]) => v.completedAt).map(([k]) => k));
  const pct = sequence.length ? Math.round((sequence.filter((l) => done.has(l.slug)).length / sequence.length) * 100) : 0;
  let level: (typeof LEVELS)[number] = "beginner";
  for (const lv of LEVELS) {
    const inLv = sequence.filter((l) => l.level === lv);
    if (inLv.length && inLv.filter((l) => done.has(l.slug)).length / inLv.length >= 0.5) level = LEVELS[Math.min(LEVELS.indexOf(lv) + 1, 3)];
    else break;
  }
  const projectPct = projectTasks.length ? Math.round((projectTasks.filter((t) => p.projectTasks.includes(t)).length / projectTasks.length) * 100) : 0;
  const resume = Object.entries(p.lessons).filter(([, v]) => !v.completedAt && v.lastSection).sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))[0]?.[0];
  const resumeLesson = sequence.find((l) => l.slug === resume);
  const quizzes = Object.entries(p.quizzes).sort((a, b) => b[1].at.localeCompare(a[1].at));
  const exercises = Object.entries(p.exercises).sort((a, b) => b[1].at.localeCompare(a[1].at));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        {resumeLesson && <Link href={`/lessons/${resumeLesson.slug}?resume=1`} className="btn-primary"><PlayCircle size={17} /> Resume “{resumeLesson.title.slice(0, 48)}{resumeLesson.title.length > 48 ? "…" : ""}”</Link>}
        <span className="ml-auto flex flex-wrap gap-2">
          <button className="btn-secondary py-2" onClick={exportProgress}><Download size={15} /> Export backup</button>
          <button className="btn-secondary py-2" onClick={() => fileRef.current?.click()}><Upload size={15} /> Import backup</button>
          <button className="btn-ghost py-2 text-rose-600" onClick={() => { if (confirm("Delete all progress saved in this browser? This can't be undone unless you exported a backup.")) { resetProgress(); setMsg("Progress cleared."); } }}><Trash2 size={15} /> Reset</button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            try { importProgress(await f.text()); setMsg("Backup imported."); } catch (err) { setMsg(`Import failed: ${(err as Error).message}`); }
            e.target.value = "";
          }} />
        </span>
      </div>
      {msg && <p role="status" className="rounded-lg bg-[var(--surface-2)] p-3 text-sm">{msg}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Overall progress" value={`${pct}%`}><ProgressBar value={pct} className="mt-2" /><p className="mt-1 text-xs muted">{done.size} of {sequence.length} lessons</p></Stat>
        <Stat label="Current level" value={<span className="capitalize">{level}</span>}><p className="mt-2 text-xs muted">Advance by completing ≥ 50% of each level's lessons</p></Stat>
        <Stat label="Learning streak" value={<span className="flex items-center gap-2"><Flame className="text-orange-500" /> {streakOf(p.activityDays)} day{streakOf(p.activityDays) === 1 ? "" : "s"}</span>}><p className="mt-2 text-xs muted">Any lesson, quiz or lab activity counts</p></Stat>
        <Stat label="Retail project" value={`${projectPct}%`}><ProgressBar value={projectPct} className="mt-2" /><Link href="/project" className="mt-1 block text-xs underline">Open project</Link></Stat>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={`Completed lessons (${done.size})`}>
          {sequence.filter((l) => done.has(l.slug)).map((l) => <Row key={l.slug} l={l} icon={<CheckCircle2 size={16} className="text-emerald-600" />} />)}
          {!done.size && <p className="text-sm muted">None yet — your first completion unlocks “First Steps”.</p>}
        </Card>
        <Card title={`Pending lessons (${sequence.length - done.size})`}>
          <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
            {sequence.filter((l) => !done.has(l.slug)).map((l) => <Row key={l.slug} l={l} icon={<Circle size={16} className="muted" />} />)}
          </div>
        </Card>
      </div>

      <Card title="Achievements">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(ACHIEVEMENTS).map(([k, a]) => (
            <li key={k} className={`rounded-xl border p-3 text-sm ${p.achievements[k] ? "border-amber-400/50 bg-amber-400/10" : "border-[var(--border)] opacity-55"}`}>
              <p className="text-xl">{a.icon}</p><p className="font-semibold">{a.title}</p><p className="text-xs muted">{a.description}</p>
              {!p.achievements[k] && <p className="mt-1 text-[10px] uppercase tracking-wide muted">Locked</p>}
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Quiz & assessment scores">
          {quizzes.length ? (
            <table className="w-full text-sm"><thead><tr className="text-left muted"><th className="py-1">Quiz</th><th>Best</th><th>Last</th><th>Date</th></tr></thead>
              <tbody>{quizzes.map(([k, q]) => <tr key={k} className="border-t border-[var(--border)]"><td className="py-1.5">{k.replace(/^lesson:/, "Lesson · ").replace(/^cert:/, "Cert · ").replace(/^debug:all/, "Debugging scenarios")}</td><td className={q.best / q.total >= 0.7 ? "text-emerald-600" : "text-amber-600"}>{q.best}/{q.total}</td><td>{q.last}/{q.total}</td><td className="muted">{q.at.slice(0, 10)}</td></tr>)}</tbody></table>
          ) : <p className="text-sm muted">No attempts yet.</p>}
        </Card>
        <Card title="Lab results">
          {exercises.length ? (
            <ul className="space-y-1.5 text-sm">{exercises.map(([k, e]) => <li key={k} className="flex justify-between gap-2"><span>{k}</span><span className={e.passed ? "text-emerald-600" : "text-amber-600"}>{e.passed ? "Passed" : `${e.score}%`}</span></li>)}</ul>
          ) : <p className="text-sm muted">Try the <Link className="underline" href="/playground/developer">Developer</Link> or <Link className="underline" href="/playground/admin">Admin</Link> playground.</p>}
        </Card>
      </div>

      <Card title={<span className="flex items-center gap-2"><Bookmark size={16} /> Bookmarks</span>}>
        {p.bookmarks.length ? <ul className="space-y-1 text-sm">{p.bookmarks.map((b) => <li key={b.href}><Link className="underline" href={b.href}>{b.title}</Link></li>)}</ul> : <p className="text-sm muted">Bookmark lessons with the button at the top of any lesson.</p>}
      </Card>
    </div>
  );
}

function Stat({ label, value, children }: { label: string; value: React.ReactNode; children?: React.ReactNode }) {
  return <div className="card p-5"><p className="text-xs font-semibold uppercase tracking-wider muted">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p>{children}</div>;
}
function Card({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return <section className="card p-5"><h2 className="mb-3 font-bold">{title}</h2><div className="space-y-1.5">{children}</div></section>;
}
function Row({ l, icon }: { l: L; icon: React.ReactNode }) {
  return <Link href={`/lessons/${l.slug}`} className="flex items-center gap-2 rounded-lg p-1.5 text-sm hover:bg-[var(--surface-2)]">{icon}<span className="flex-1">{l.title}</span><LevelBadge level={l.level} /></Link>;
}
