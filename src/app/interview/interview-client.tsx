"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Timer, Shuffle } from "lucide-react";

type Q = { id: string; track: string; type: string; q: string; a: string; keyPoints: string[]; lesson?: { slug: string; title: string } };

export function InterviewClient({ tracks, questions }: { tracks: { id: string; title: string; focus: string }[]; questions: Q[] }) {
  const params = useSearchParams();
  const [track, setTrack] = useState(params.get("track") ?? "beginner");
  const [type, setType] = useState("all");
  const [mock, setMock] = useState<Q[] | null>(null);
  const list = questions.filter((q) => q.track === track && (type === "all" || q.type === type));
  const types = useMemo(() => ["all", ...new Set(questions.filter((q) => q.track === track).map((q) => q.type))], [questions, track]);
  const t = tracks.find((x) => x.id === track);

  if (mock) return <MockInterview qs={mock} onExit={() => setMock(null)} />;
  return (
    <div>
      <div role="tablist" className="flex flex-wrap gap-2">
        {tracks.map((x) => <button key={x.id} role="tab" aria-selected={track === x.id} onClick={() => { setTrack(x.id); setType("all"); }} className={clsx("rounded-xl px-4 py-2 text-sm font-semibold", track === x.id ? "bg-brand-600 text-white" : "border border-[var(--border)] hover:bg-[var(--surface-2)]")}>{x.title}</button>)}
      </div>
      <p className="mt-3 text-sm muted">{t?.focus}</p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {types.map((ty) => <button key={ty} onClick={() => setType(ty)} className={clsx("chip capitalize", type === ty && "border-brand-500 text-brand-700 dark:text-brand-300")}>{ty}</button>)}
        <button className="btn-primary ml-auto py-2" onClick={() => setMock([...questions.filter((q) => q.track === track)].sort(() => Math.random() - 0.5).slice(0, 5))}><Shuffle size={15} /> Start 5-question mock interview</button>
      </div>
      <div className="mt-6 space-y-3">
        {list.map((q) => (
          <details key={q.id} id={q.id} className="card p-5">
            <summary className="cursor-pointer list-none"><span className="chip mr-2 capitalize">{q.type}</span><span className="font-semibold">{q.q}</span></summary>
            <div className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-relaxed">
              <p className="text-xs font-semibold uppercase tracking-wider muted">Model answer</p>
              <p className="mt-1">{q.a}</p>
              {q.keyPoints.length > 0 && <p className="mt-3 text-xs"><strong>Interviewers listen for:</strong> {q.keyPoints.join(" · ")}</p>}
              {q.lesson && <p className="mt-2 text-xs muted">From lesson <Link className="underline" href={`/lessons/${q.lesson.slug}`}>{q.lesson.title}</Link></p>}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

function MockInterview({ qs, onExit }: { qs: Q[]; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState("");
  const [reveal, setReveal] = useState(false);
  const [ratings, setRatings] = useState<number[]>([]);
  const [secs, setSecs] = useState(180);
  useEffect(() => { if (reveal) return; const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, [reveal, i]);
  if (i >= qs.length) {
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center">
        <h2 className="text-2xl font-bold">Mock interview complete</h2>
        <p className="mt-2 muted">Self-assessed average: <strong>{avg.toFixed(1)} / 3</strong></p>
        <p className="mt-2 text-sm">{avg >= 2.5 ? "Interview-ready on this track — try the next level." : avg >= 1.5 ? "Solid base. Re-read the model answers you rated 1–2 and retry." : "Revisit the linked lessons, then retry this track."}</p>
        <button className="btn-primary mt-6" onClick={onExit}>Back to question bank</button>
      </div>
    );
  }
  const q = qs[i];
  return (
    <div className="card mx-auto max-w-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-sm"><span className="muted">Question {i + 1} of {qs.length}</span><span className={clsx("flex items-center gap-1 font-mono", secs < 30 && "text-rose-600")}><Timer size={15} /> {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span></div>
      <h2 className="mt-3 text-xl font-bold">{q.q}</h2>
      <textarea className="input mt-4 min-h-40" placeholder="Answer as you would out loud — structure: context → approach → trade-offs." value={answer} onChange={(e) => setAnswer(e.target.value)} />
      {!reveal ? <button className="btn-primary mt-3" onClick={() => setReveal(true)}>Reveal model answer</button> : (
        <div className="mt-4 rounded-xl bg-[var(--surface-2)] p-4 text-sm">
          <p className="font-semibold">Model answer</p><p className="mt-1">{q.a}</p>
          {q.keyPoints.length > 0 && <p className="mt-2 text-xs">Did you cover: {q.keyPoints.join(" · ")}?</p>}
          <p className="mt-4 text-xs font-semibold">Rate your answer</p>
          <div className="mt-2 flex gap-2">
            {[["Missed key points", 1], ["Partially", 2], ["Nailed it", 3]].map(([l, v]) => (
              <button key={v} className="btn-secondary py-2" onClick={() => { setRatings((r) => [...r, v as number]); setI((x) => x + 1); setAnswer(""); setReveal(false); setSecs(180); }}>{l}</button>
            ))}
          </div>
        </div>
      )}
      <button className="mt-6 text-xs underline muted" onClick={onExit}>Exit mock interview</button>
    </div>
  );
}
