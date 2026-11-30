"use client";
import { useState } from "react";
import { useProgress, update, award } from "@/lib/local-progress";
import { CheckCircle2, XCircle } from "lucide-react";
import clsx from "clsx";

type Q = { q: string; options: string[]; multi?: boolean };
type R = { correct: boolean; answer: number | number[]; explanation: string };

export function Quiz({ quizKey, questions, passMark = 70 }: { quizKey: string; questions: Q[]; passMark?: number; title?: string }) {
  const best = useProgress().quizzes[quizKey];
  const [answers, setAnswers] = useState<(number | number[] | null)[]>(questions.map(() => null));
  const [res, setRes] = useState<{ score: number; total: number; passed: boolean; results: R[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/quiz", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ quizKey, answers }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Failed");
      setRes(j);
      update((st) => {
        const prev = st.quizzes[quizKey];
        st.quizzes[quizKey] = { best: Math.max(prev?.best ?? 0, j.score), total: j.total, last: j.score, at: new Date().toISOString() };
        if (j.score === j.total && quizKey.startsWith("lesson:")) award(st, "perfect-quiz");
        return st;
      });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      {best && <p className="text-sm muted">Your best score (saved in this browser): <strong>{best.best}/{best.total}</strong></p>}
      <ol className="space-y-4">
        {questions.map((q, i) => {
          const r = res?.results[i];
          return (
            <li key={i} className="card p-4">
              <p className="font-medium"><span className="muted">{i + 1}.</span> {q.q}</p>
              <div className="mt-3 grid gap-2" role="radiogroup" aria-label={`Question ${i + 1}`}>
                {q.options.map((o, oi) => {
                  const chosen = answers[i] === oi;
                  const isAnswer = r && (Array.isArray(r.answer) ? r.answer.includes(oi) : r.answer === oi);
                  return (
                    <button key={oi} role="radio" aria-checked={chosen} disabled={!!res}
                      onClick={() => setAnswers((a) => a.map((x, xi) => (xi === i ? oi : x)))}
                      className={clsx("rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                        chosen ? "border-brand-500 bg-brand-500/10" : "border-[var(--border)] hover:bg-[var(--surface-2)]",
                        res && isAnswer && "border-emerald-500 bg-emerald-500/10",
                        res && chosen && !isAnswer && "border-rose-500 bg-rose-500/10")}>
                      {o}
                    </button>
                  );
                })}
              </div>
              {r && (
                <p className={clsx("mt-3 flex gap-2 text-sm", r.correct ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300")}>
                  {r.correct ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                  <span><strong>{r.correct ? "Correct." : "Not quite."}</strong> <span className="text-[var(--text)]">{r.explanation}</span></span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {res ? (
        <div className={clsx("flex flex-wrap items-center gap-3 rounded-xl p-4", res.passed ? "bg-emerald-500/10" : "bg-amber-500/10")} aria-live="polite">
          <strong>{res.score}/{res.total} ({Math.round((res.score / res.total) * 100)}%) — {res.passed ? "Passed" : `Below ${passMark}% — review the explanations and retry`}</strong>
          <button className="btn-secondary py-2" onClick={() => { setRes(null); setAnswers(questions.map(() => null)); }}>Retry</button>
        </div>
      ) : (
        <button className="btn-primary" onClick={submit} disabled={busy || answers.some((a) => a === null)}>{busy ? "Grading…" : "Submit answers"}</button>
      )}
      {err && <p className="text-sm text-rose-600">{err}</p>}
    </div>
  );
}
