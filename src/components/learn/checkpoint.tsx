"use client";
import { useState } from "react";
import { useProgress, update, award, lessonEntry } from "@/lib/local-progress";
import { CheckCircle2, XCircle, Lightbulb, RotateCcw, Sparkles, AlertTriangle, ListChecks } from "lucide-react";
import dynamic from "next/dynamic";
const CodeEditor = dynamic(() => import("@/components/code-editor").then((m) => m.CodeEditor), { ssr: false, loading: () => <div className="h-64 animate-pulse rounded-xl bg-[var(--surface-2)]" /> });

type Feedback = { score: number; passed: boolean; correct: string[]; incorrect: string[]; missing: string[]; improve: string[]; ideal: string; evaluator: string; codeFindings?: { id: string; label: string; passed: boolean; message: string; severity: string }[] };

export function CheckpointBox({ slug, cp }: {
  slug: string;
  cp: { id: string; question: string; kind: "text" | "code"; starter?: string; passScore: number };
}) {
  const [answer, setAnswer] = useState(cp.starter ?? "");
  const [fb, setFb] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const progress = useProgress();
  const passed = !!progress.lessons[slug]?.passedChecks.includes(cp.id);
  const [attempt, setAttempt] = useState(0);
  const [showIdeal, setShowIdeal] = useState(false);
  const [err, setErr] = useState("");

  async function submit() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/checkpoint", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, checkpointId: cp.id, answer }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Failed");
      const n = attempt + 1;
      setFb(j.feedback); setAttempt(n); setShowIdeal(false);
      update((st) => {
        const e = lessonEntry(st, slug);
        e.updatedAt = new Date().toISOString();
        if (j.feedback.passed && !e.passedChecks.includes(cp.id)) {
          e.passedChecks = [...e.passedChecks, cp.id];
          award(st, "first-checkpoint");
          if (n > 1) award(st, "persistence");
        }
        st.lessons[slug] = e;
        return st;
      });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <section className="my-8 rounded-2xl border-2 border-brand-500/30 bg-brand-500/[0.04] p-5 sm:p-6" aria-labelledby={`cp-${cp.id}`}>
      <div className="flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Lightbulb size={17} /></span>
        <h3 id={`cp-${cp.id}`} className="text-sm font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">Knowledge checkpoint</h3>
        {passed && <span className="chip ml-auto border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={13} /> Passed</span>}
      </div>
      <p className="mt-3 font-medium leading-relaxed">{cp.question}</p>
        <>
          <div className="mt-4">
            {cp.kind === "code" ? (
              <CodeEditor value={answer} onChange={setAnswer} language="apex" height="320px" />
            ) : (
              <textarea className="input min-h-36 leading-relaxed" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Explain in your own words…" aria-label="Your answer" />
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button className="btn-primary" onClick={submit} disabled={busy || answer.trim().length < 3}>{busy ? "Evaluating…" : fb ? "Resubmit" : "Submit answer"}</button>
            {fb && !fb.passed && <button className="btn-ghost" onClick={() => setFb(null)}><RotateCcw size={15} /> Retry</button>}
            <span className="text-xs muted">Pass mark {cp.passScore}% · {cp.kind === "code" ? "code is checked for logic, bulkification, security and error handling" : "graded against a published rubric"}</span>
          </div>
          {err && <p className="mt-3 text-sm text-rose-600">{err}</p>}
        </>
      {fb && (
        <div className="mt-5 space-y-4" aria-live="polite">
          <div className={`flex items-center gap-3 rounded-xl p-3.5 ${fb.passed ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
            {fb.passed ? <CheckCircle2 className="text-emerald-600" /> : <AlertTriangle className="text-amber-600" />}
            <div>
              <p className="font-semibold">{fb.passed ? "Passed" : "Not yet — review the feedback and try again"} · {fb.score}%</p>
              <p className="text-xs muted">Attempt {attempt} this visit · evaluated by {fb.evaluator === "llm" ? "AI grader using the lesson rubric" : "the lesson rubric"}{fb.passed ? "" : " · you can't advance past this checkpoint until it's passed"}</p>
            </div>
          </div>
          <FeedbackList icon={<CheckCircle2 size={15} className="text-emerald-600" />} title="What you understood correctly" items={fb.correct} />
          <FeedbackList icon={<XCircle size={15} className="text-rose-600" />} title="What is incorrect" items={fb.incorrect} />
          <FeedbackList icon={<ListChecks size={15} className="text-amber-600" />} title="What is missing" items={fb.missing} />
          <FeedbackList icon={<Sparkles size={15} className="text-brand-600" />} title="How to improve" items={fb.improve} />
          {fb.codeFindings && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">Code review checks</h4>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {fb.codeFindings.map((f) => (
                  <li key={f.id} className="flex gap-2 rounded-lg border border-[var(--border)] p-2 text-xs">
                    {f.passed ? <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={14} className="mt-0.5 shrink-0 text-rose-600" />}
                    <span><strong>{f.label}</strong><br /><span className="muted">{f.message}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <button className="btn-secondary py-2 text-xs" onClick={() => setShowIdeal((v) => !v)}>{showIdeal ? "Hide" : "Show"} ideal answer</button>
            {showIdeal && <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed">{fb.ideal}</pre>}
          </div>
        </div>
      )}
    </section>
  );
}

function FeedbackList({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h4 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">{icon} {title}</h4>
      <ul className="ml-6 list-disc space-y-1 text-sm">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  );
}
