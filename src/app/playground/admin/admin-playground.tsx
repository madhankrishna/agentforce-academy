"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import { ArrowUp, ArrowDown, CheckCircle2, XCircle } from "lucide-react";
import type { AdminSim } from "@/lib/data";
import { IR_RECORDS, IR_RULES, simulateIdentity, simulateRouting, normPhone, type IrRuleId, type SubagentDraft } from "@/lib/sims";
import { submitExercise } from "@/components/submit-exercise";

export function AdminPlayground({ sims }: { sims: AdminSim[] }) {
  const params = useSearchParams();
  const [id, setId] = useState(sims.find((s) => s.id === params.get("ex"))?.id ?? sims[0].id);
  const sim = sims.find((s) => s.id === id)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <ul className="space-y-2">
        {sims.map((s, i) => (
          <li key={s.id}><button onClick={() => setId(s.id)} className={clsx("w-full rounded-xl border p-3 text-left text-sm", id === s.id ? "border-brand-500 bg-brand-500/10" : "border-[var(--border)] hover:bg-[var(--surface-2)]")}>
            <span className="text-xs muted">Exercise {i + 1}</span><span className="block font-semibold">{s.title}</span></button></li>
        ))}
      </ul>
      <div key={sim.id} className="min-w-0 space-y-4">
        <div className="card p-5"><h2 className="text-lg font-bold">{sim.title}</h2><p className="mt-1 text-sm muted">{sim.brief}</p><p className="mt-2 text-xs">Related lesson: <Link className="underline" href={`/lessons/${sim.lesson}`}>{sim.lesson}</Link></p></div>
        {sim.kind === "ordering" && <Ordering sim={sim} />}
        {sim.kind === "config" && <StreamConfig sim={sim} />}
        {sim.kind === "identity" && <Identity sim={sim} />}
        {sim.kind === "subagents" && <Subagents sim={sim} />}
        {sim.kind === "permissions" && <Permissions sim={sim} />}
      </div>
    </div>
  );
}

function useSubmit(id: string) {
  const [res, setRes] = useState<{ score: number; passed: boolean; feedback: Record<string, unknown> } | null>(null);
  async function submit(payload: unknown) {
    const r = await submitExercise(id, JSON.stringify(payload));
    if ("error" in r) return null;
    setRes(r); return r;
  }
  const banner = res ? <p className={clsx("rounded-xl p-3 text-sm font-semibold", res.passed ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300")}>{res.passed ? "✔ Passed — saved in this browser" : `Score ${res.score}% — adjust and resubmit`}</p> : null;
  return { res, submit, banner };
}

function Ordering({ sim }: { sim: AdminSim }) {
  const initial = useMemo(() => [...sim.items!].sort((a, b) => (a.length * 7) % 11 - (b.length * 7) % 11), [sim]);
  const [order, setOrder] = useState(initial);
  const { res, submit, banner } = useSubmit(sim.id);
  const move = (i: number, d: number) => setOrder((o) => { const n = [...o]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  return (
    <div className="space-y-3">
      <ol className="space-y-2">
        {order.map((item, i) => {
          const right = res && item === sim.items![i];
          return (
            <li key={item} className={clsx("card flex items-center gap-3 p-3 text-sm", res && (right ? "border-emerald-500/50" : "border-rose-500/50"))}>
              <span className="w-6 text-center font-bold text-brand-600">{i + 1}</span><span className="flex-1">{item}</span>
              <button aria-label="Move up" className="btn-ghost p-1.5" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></button>
              <button aria-label="Move down" className="btn-ghost p-1.5" disabled={i === order.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></button>
            </li>
          );
        })}
      </ol>
      <button className="btn-primary" onClick={() => submit(order)}>Check order</button>
      {banner}
    </div>
  );
}

function StreamConfig({ sim }: { sim: AdminSim }) {
  const opts = sim.options as { category: string[]; dmo: string[] };
  const [vals, setVals] = useState(sim.rows!.map(() => ({ category: "", key: "", dmo: "" })));
  const { res, submit, banner } = useSubmit(sim.id);
  const results = (res?.feedback?.results ?? []) as { category: boolean; key: boolean; dmo: boolean; answer: { category: string; key: string; dmo: string } }[];
  const set = (i: number, k: "category" | "key" | "dmo", v: string) => setVals((a) => a.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
        <thead><tr className="text-left muted"><th className="p-2">Dataset (fields)</th><th className="p-2">Category</th><th className="p-2">Primary key</th><th className="p-2">Target DMO</th></tr></thead>
        <tbody>{sim.rows!.map((r, i) => (
          <tr key={r.dataset} className="border-t border-[var(--border)] align-top">
            <td className="p-2"><strong>{r.dataset}</strong><p className="font-mono text-[11px] muted">{r.fields.join(", ")}</p></td>
            {(["category", "key", "dmo"] as const).map((k) => (
              <td key={k} className="p-2">
                <select aria-label={`${r.dataset} ${k}`} className={clsx("input py-2", results[i] && (results[i][k] ? "border-emerald-500" : "border-rose-500"))} value={vals[i][k]} onChange={(e) => set(i, k, e.target.value)}>
                  <option value="">Choose…</option>
                  {(k === "key" ? r.fields : k === "category" ? opts.category : opts.dmo).map((o) => <option key={o}>{o}</option>)}
                </select>
                {results[i] && !results[i][k] && <p className="mt-1 text-[11px] text-rose-600">Expected: {results[i].answer[k]}</p>}
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table></div>
      <button className="btn-primary" onClick={() => submit(vals)} disabled={vals.some((v) => !v.category || !v.key || !v.dmo)}>Validate configuration</button>
      {banner}
    </div>
  );
}

function Identity({ sim }: { sim: AdminSim }) {
  const [rules, setRules] = useState<IrRuleId[]>([]);
  const r = simulateIdentity(rules);
  const { submit, banner } = useSubmit(sim.id);
  return (
    <div className="space-y-5">
      <div className="card p-4">
        <p className="text-sm font-semibold">Match rules (rules are OR'ed; criteria inside a rule are AND'ed)</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {IR_RULES.map((x) => (
            <li key={x.id}><label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[var(--border)] p-2.5 text-sm">
              <input type="checkbox" className="mt-0.5 accent-brand-600" checked={rules.includes(x.id)} onChange={(e) => setRules((s) => (e.target.checked ? [...s, x.id] : s.filter((y) => y !== x.id)))} />{x.label}
            </label></li>
          ))}
        </ul>
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Metric label="Source records" value={IR_RECORDS.length} />
        <Metric label="Unified profiles" value={r.profiles.length} hint={`truth: ${r.truthProfiles}`} />
        <Metric label="Consolidation rate" value={`${r.consolidation}%`} />
        <Metric label="Over-merged / under-merged" value={`${r.overMerged} / ${r.underMerged.length}`} bad={r.overMerged + r.underMerged.length > 0} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {r.profiles.map((p, i) => (
          <div key={i} className={clsx("card p-4 text-sm", p.overMerged && "border-rose-500/60 bg-rose-500/5")}>
            <p className="font-semibold">Unified profile {i + 1} {p.overMerged ? <span className="text-rose-600">— merges {p.persons.join(" + ")}</span> : <span className="muted">— {p.persons[0]}</span>}</p>
            <ul className="mt-2 space-y-1 font-mono text-[11px]">
              {p.records.map((rec) => <li key={rec.id}><span className="chip mr-1 text-[10px]">{rec.source}</span>{rec.first} {rec.last} · {rec.email ?? "—"} · {rec.phone ? `${rec.phone} → ${normPhone(rec.phone, rec.cc)}` : "—"}{rec.loyalty ? ` · ${rec.loyalty}` : ""}</li>)}
            </ul>
          </div>
        ))}
      </div>
      {r.underMerged.length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">Still fragmented: {r.underMerged.join(", ")}.</p>}
      <button className="btn-primary" onClick={() => submit(rules)}>Submit ruleset</button>
      {banner}
    </div>
  );
}

function Subagents({ sim }: { sim: AdminSim }) {
  const [d, setD] = useState<SubagentDraft>({ order: "", returns: "", product: "", orderInstructions: "", returnsInstructions: "" });
  const [run, setRun] = useState(false);
  const r = simulateRouting(d);
  const { submit, banner } = useSubmit(sim.id);
  const field = (k: keyof SubagentDraft, label: string, ph: string) => (
    <label className="block text-sm"><span className="font-semibold">{label}</span><textarea className="input mt-1 min-h-20" value={d[k]} placeholder={ph} onChange={(e) => setD({ ...d, [k]: e.target.value })} /></label>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {field("order", "Order Status — description", "e.g. Questions about where an order is, delivery, tracking, late or delayed parcels…")}
        {field("returns", "Returns — description", "e.g. Returns, refunds, exchanges, return labels…")}
        {field("product", "Product Advice — description", "e.g. Recommending shoes, jackets, sizes, availability and stock…")}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {field("orderInstructions", "Order Status — instructions", "Numbered, positive, testable instructions…")}
        {field("returnsInstructions", "Returns — instructions", "Numbered, positive, testable instructions…")}
      </div>
      <button className="btn-secondary" onClick={() => setRun(true)}>Run routing simulation</button>
      {run && (
        <div className="space-y-3">
          <p className="text-sm"><strong>{r.routedOk}/12</strong> utterances routed correctly · score {r.score}%</p>
          <ul className="grid gap-2 md:grid-cols-2">
            {r.results.map((u) => (
              <li key={u.text} className={clsx("flex items-start gap-2 rounded-lg border p-2.5 text-sm", u.correct ? "border-emerald-500/40" : "border-rose-500/40 bg-rose-500/5")}>
                {u.correct ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={15} className="mt-0.5 shrink-0 text-rose-600" />}
                <span>“{u.text}”<br /><span className="text-xs muted">routed → <strong>{u.routed}</strong>{!u.correct && ` (expected ${u.expected})`}</span></span>
              </li>
            ))}
          </ul>
          <ul className="space-y-1 text-sm">{r.checks.map((c) => <li key={c.label} className="flex gap-2">{c.ok ? <CheckCircle2 size={15} className="text-emerald-600" /> : <XCircle size={15} className="text-rose-600" />}{c.label}</li>)}</ul>
          <p className="text-xs muted">Simulation note: this router counts keyword overlap between each utterance and your descriptions. The real Agent Router uses an LLM, but the lesson is the same — distinct, specific descriptions route reliably.</p>
          <button className="btn-primary" onClick={() => submit(d)}>Submit design</button>
          {banner}
        </div>
      )}
    </div>
  );
}

function Permissions({ sim }: { sim: AdminSim }) {
  const opts = sim.options as { id: string; label: string }[];
  const [sel, setSel] = useState<string[]>([]);
  const { res, submit, banner } = useSubmit(sim.id);
  const fb = res?.feedback as { missing?: string[]; excess?: string[] } | undefined;
  return (
    <div className="space-y-4">
      <ul className="grid gap-2 sm:grid-cols-2">
        {opts.map((o) => <li key={o.id}><label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[var(--border)] p-2.5 text-sm"><input type="checkbox" className="mt-0.5 accent-brand-600" checked={sel.includes(o.id)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, o.id] : s.filter((x) => x !== o.id)))} />{o.label}</label></li>)}
      </ul>
      <button className="btn-primary" onClick={() => submit(sel)}>Review permission set</button>
      {banner}
      {fb && (fb.missing?.length || fb.excess?.length) ? (
        <div className="space-y-2 text-sm">
          {!!fb.missing?.length && <div><strong>Missing (agent will fail):</strong><ul className="ml-5 list-disc">{fb.missing.map((m) => <li key={m}>{m}</li>)}</ul></div>}
          {!!fb.excess?.length && <div><strong>Excessive (security risk):</strong><ul className="ml-5 list-disc">{fb.excess.map((m) => <li key={m}>{m}</li>)}</ul></div>}
        </div>
      ) : null}
    </div>
  );
}

function Metric({ label, value, hint, bad }: { label: string; value: React.ReactNode; hint?: string; bad?: boolean }) {
  return <div className={clsx("card p-3", bad && "border-rose-500/50")}><p className="text-xs muted">{label}</p><p className="text-xl font-bold">{value}</p>{hint && <p className="text-[11px] muted">{hint}</p>}</div>;
}
