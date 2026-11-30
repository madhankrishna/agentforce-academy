"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import clsx from "clsx";
import { CheckCircle2, XCircle, Play, ShieldCheck, Lightbulb, Database } from "lucide-react";
import type { PlaygroundData } from "@/lib/data";
import { analyzeApex, scoreFindings, type ApexFinding } from "@/lib/apex-analyzer";
import { validatePayload } from "@/lib/sims";
import { compareResults, type ResultSet } from "@/lib/sql-compare";
import { submitExercise } from "@/components/submit-exercise";
import { Quiz } from "@/components/learn/quiz";
import type { Database as SqlDb } from "sql.js";

const CodeEditor = dynamic(() => import("@/components/code-editor").then((m) => m.CodeEditor), { ssr: false, loading: () => <div className="h-80 animate-pulse rounded-xl bg-[var(--surface-2)]" /> });
const TABS = [["apex", "Apex code review"], ["sql", "SQL Lab"], ["json", "JSON payloads"], ["debug", "Debugging scenarios"]] as const;

export function DevPlayground({ pg }: { pg: PlaygroundData }) {
  const params = useSearchParams();
  const [tab, setTab] = useState<string>(params.get("tab") ?? "apex");
  return (
    <div>
      <div role="tablist" className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={clsx("rounded-xl px-4 py-2 text-sm font-semibold", tab === id ? "bg-brand-600 text-white" : "border border-[var(--border)] hover:bg-[var(--surface-2)]")}>{label}</button>)}
      </div>
      {tab === "apex" && <ApexLab pg={pg} initial={params.get("ex")} />}
      {tab === "sql" && <SqlLab pg={pg} initial={params.get("ex")} />}
      {tab === "json" && <JsonLab pg={pg} />}
      {tab === "debug" && (
        <div className="space-y-6">
          {pg.debugging.map((d, i) => <div key={d.id} className="card p-4 text-sm"><p className="font-semibold">Scenario {i + 1}: {d.title}</p><p className="mt-1 font-mono text-xs leading-relaxed muted">{d.symptom}</p></div>)}
          <Quiz quizKey="debug:all" questions={pg.debugging.map((d, i) => ({ q: `Scenario ${i + 1} — ${d.question}`, options: d.options }))} title="debugging quiz" />
        </div>
      )}
    </div>
  );
}

function Picker<T extends { id: string; title: string; level: string }>({ items, value, onChange }: { items: T[]; value: string; onChange: (id: string) => void }) {
  return (
    <ul className="space-y-2">
      {items.map((x) => (
        <li key={x.id}><button onClick={() => onChange(x.id)} className={clsx("w-full rounded-xl border p-3 text-left text-sm", value === x.id ? "border-brand-500 bg-brand-500/10" : "border-[var(--border)] hover:bg-[var(--surface-2)]")}>
          <span className="block font-semibold">{x.title}</span><span className="text-xs capitalize muted">{x.level}</span>
        </button></li>
      ))}
    </ul>
  );
}

function ServerNote({ res }: { res: { passed: boolean; score: number } | null | "signin" }) {
  if (!res || res === "signin") return null;
  return <p className={clsx("text-sm font-semibold", res.passed ? "text-emerald-600" : "text-amber-600")}>Saved in this browser: {res.passed ? "Passed ✔" : `${res.score}% — keep going`}</p>;
}

function ApexLab({ pg, initial }: { pg: PlaygroundData; initial: string | null }) {
  const [id, setId] = useState(pg.apex.find((x) => x.id === initial)?.id ?? pg.apex[0].id);
  const ex = pg.apex.find((x) => x.id === id)!;
  const [code, setCode] = useState(ex.starter);
  const [findings, setFindings] = useState<ApexFinding[] | null>(null);
  const [hint, setHint] = useState(0);
  const [server, setServer] = useState<{ passed: boolean; score: number } | null | "signin">(null);
  useEffect(() => { setCode(ex.starter); setFindings(null); setHint(0); setServer(null); }, [ex]);
  async function run() {
    const f = analyzeApex(code, ex.rules);
    setFindings(f);
    { const r = await submitExercise(ex.id, code); setServer("error" in r ? null : r); }
  }
  const score = findings ? scoreFindings(findings) : null;
  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)_320px]">
      <Picker items={pg.apex} value={id} onChange={setId} />
      <div className="min-w-0 space-y-3">
        <div className="card p-4 text-sm"><p className="font-semibold">{ex.title}</p><p className="mt-1 muted">{ex.brief}</p><p className="mt-2 text-xs">Related lesson: <Link className="underline" href={`/lessons/${ex.lesson}`}>{ex.lesson}</Link></p></div>
        <CodeEditor value={code} onChange={setCode} language="apex" height="440px" />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-primary" onClick={run}><ShieldCheck size={16} /> Run code review</button>
          <button className="btn-secondary" onClick={() => setHint((h) => Math.min(h + 1, ex.hints.length))} disabled={hint >= ex.hints.length}><Lightbulb size={16} /> Hint ({hint}/{ex.hints.length})</button>
          <button className="btn-ghost" onClick={() => setCode(ex.starter)}>Reset</button>
        </div>
        {hint > 0 && <ul className="list-disc space-y-1 rounded-xl bg-[var(--surface-2)] p-4 pl-8 text-sm">{ex.hints.slice(0, hint).map((h) => <li key={h}>{h}</li>)}</ul>}
      </div>
      <div className="space-y-3">
        <h3 className="font-semibold">Review results</h3>
        {!findings && <p className="text-sm muted">Run the review to check bulkification, security, error handling and agent-action conventions.</p>}
        {findings && <p className={clsx("text-2xl font-bold", findings.every((f) => f.passed) ? "text-emerald-600" : "text-amber-600")}>{score}%{findings.every((f) => f.passed) && " — all checks pass"}</p>}
        {findings?.map((f) => (
          <div key={f.id} className={clsx("rounded-xl border p-3 text-sm", f.passed ? "border-emerald-500/30" : f.severity === "critical" ? "border-rose-500/50 bg-rose-500/5" : "border-amber-500/40 bg-amber-500/5")}>
            <p className="flex items-center gap-1.5 font-semibold">{f.passed ? <CheckCircle2 size={15} className="text-emerald-600" /> : <XCircle size={15} className="text-rose-600" />}{f.label}</p>
            <p className="mt-1 text-xs muted"><span className="uppercase">{f.category} · {f.severity}</span> — {f.message}</p>
          </div>
        ))}
        <ServerNote res={server} />
      </div>
    </div>
  );
}

function SqlLab({ pg, initial }: { pg: PlaygroundData; initial: string | null }) {
  const [id, setId] = useState(pg.sql.find((x) => x.id === initial)?.id ?? pg.sql[0].id);
  const ex = pg.sql.find((x) => x.id === id)!;
  const [q, setQ] = useState(ex.starter);
  const dbRef = useRef<SqlDb | null>(null);
  const [ready, setReady] = useState(false);
  const [out, setOut] = useState<ResultSet | null>(null);
  const [err, setErr] = useState("");
  const [check, setCheck] = useState<{ equal: boolean; issues: string[] } | null>(null);
  const [server, setServer] = useState<{ passed: boolean; score: number } | null | "signin">(null);
  const [tables, setTables] = useState<{ name: string; cols: string[] }[]>([]);
  useEffect(() => { setQ(ex.starter); setOut(null); setErr(""); setCheck(null); setServer(null); }, [ex]);
  useEffect(() => {
    (async () => {
      const initSqlJs = (await import("sql.js")).default;
      const SQL = await initSqlJs({ locateFile: (f: string) => `/${f}` } as unknown as Parameters<typeof initSqlJs>[0]);
      const seed = await (await fetch("/api/project-sample/dataset.sql")).text();
      const db = new SQL.Database();
      db.run(seed);
      dbRef.current = db;
      const t = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")[0]?.values.map((r) => String(r[0])) ?? [];
      setTables(t.map((name) => ({ name, cols: db.exec(`PRAGMA table_info(${name})`)[0].values.map((r) => String(r[1])) })));
      setReady(true);
    })().catch((e) => setErr(String(e)));
  }, []);
  const exec = (sql: string): ResultSet | null => { const r = dbRef.current!.exec(sql); const last = r[r.length - 1]; return last ? { columns: last.columns, values: last.values } : { columns: [], values: [] }; };
  async function run(grade: boolean) {
    setErr(""); setCheck(null);
    if (!/^\s*(select|with)\b/i.test(q)) { setErr("Only SELECT/WITH queries are allowed in the lab."); return; }
    try {
      const r = exec(q); setOut(r);
      if (grade) {
        setCheck(compareResults(r, exec(ex.expected)!, ex.orderMatters));
        { const s = await submitExercise(ex.id, q); setServer("error" in s ? null : s); }
      }
    } catch (e) { setErr((e as Error).message); setOut(null); }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)_260px]">
      <Picker items={pg.sql} value={id} onChange={setId} />
      <div className="min-w-0 space-y-3">
        <div className="card p-4 text-sm"><p className="font-semibold">{ex.title}</p><p className="mt-1">{ex.prompt}</p><p className="mt-2 text-xs muted">Hint: {ex.hint}</p></div>
        <CodeEditor value={q} onChange={setQ} language="sql" height="220px" />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-secondary" disabled={!ready} onClick={() => run(false)}><Play size={15} /> Run</button>
          <button className="btn-primary" disabled={!ready} onClick={() => run(true)}><CheckCircle2 size={15} /> Check answer</button>
          {!ready && <span className="text-xs muted">Loading SQLite…</span>}
        </div>
        {err && <p className="rounded-lg bg-rose-500/10 p-3 font-mono text-xs text-rose-700 dark:text-rose-300">{err}</p>}
        {check && <div className={clsx("rounded-xl p-3 text-sm", check.equal ? "bg-emerald-500/10" : "bg-amber-500/10")}>{check.equal ? <strong>✔ Exact match with the expected result.</strong> : <><strong>Not yet:</strong><ul className="ml-5 list-disc">{check.issues.map((i) => <li key={i}>{i}</li>)}</ul></>}</div>}
        <ServerNote res={server} />
        {out && (
          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-xs"><thead className="bg-[var(--surface-2)]"><tr>{out.columns.map((c) => <th key={c} className="px-3 py-2 text-left font-semibold">{c}</th>)}</tr></thead>
              <tbody>{out.values.slice(0, 200).map((r, i) => <tr key={i} className="border-t border-[var(--border)]">{r.map((v, j) => <td key={j} className="px-3 py-1.5 font-mono">{v === null ? <em className="muted">null</em> : String(v)}</td>)}</tr>)}</tbody></table>
            <p className="px-3 py-1.5 text-[11px] muted">{out.values.length} row(s)</p>
          </div>
        )}
      </div>
      <aside className="card h-fit p-4 text-xs">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Database size={14} /> Schema (simulated)</p>
        <ul className="space-y-2">{tables.map((t) => <li key={t.name}><button className="font-mono font-semibold text-brand-700 hover:underline dark:text-brand-300" onClick={() => setQ(`SELECT * FROM ${t.name} LIMIT 20`)}>{t.name}</button><p className="muted">{t.cols.join(", ")}</p></li>)}</ul>
      </aside>
    </div>
  );
}

function JsonLab({ pg }: { pg: PlaygroundData }) {
  const ex = pg.json[0];
  const [text, setText] = useState(ex.starter);
  const [res, setRes] = useState<{ ok: boolean; issues: string[]; score: number } | null>(null);
  const [server, setServer] = useState<{ passed: boolean; score: number } | null | "signin">(null);
  const schemaText = useMemo(() => JSON.stringify(ex.schema, null, 2), [ex]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="card p-4 text-sm"><p className="font-semibold">{ex.title}</p><p className="mt-1 muted">{ex.brief}</p></div>
        <CodeEditor value={text} onChange={setText} language="json" height="340px" />
        <button className="btn-primary" onClick={async () => { setRes(validatePayload(text, ex.schema)); { const s = await submitExercise(ex.id, text); setServer("error" in s ? null : s); } }}>Validate payload</button>
        {res && <div className={clsx("rounded-xl p-3 text-sm", res.ok ? "bg-emerald-500/10" : "bg-amber-500/10")}>{res.ok ? <strong>✔ Valid Order_Event payload — ready for the Ingestion API.</strong> : <><strong>{res.issues.length} issue(s):</strong><ul className="ml-5 list-disc">{res.issues.map((i) => <li key={i}>{i}</li>)}</ul></>}</div>}
        <ServerNote res={server} />
      </div>
      <div><p className="mb-2 text-sm font-semibold">Schema rules (simplified from the OpenAPI schema)</p><pre className="overflow-auto rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs">{schemaText}</pre></div>
    </div>
  );
}
