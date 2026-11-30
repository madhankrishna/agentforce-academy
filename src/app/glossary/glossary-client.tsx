"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { GlossaryTerm } from "@/lib/data";

export function GlossaryClient({ terms, lessonTitles }: { terms: GlossaryTerm[]; lessonTitles: Record<string, string> }) {
  const [q, setQ] = useState("");
  const byId = useMemo(() => Object.fromEntries(terms.map((t) => [t.id, t])), [terms]);
  const list = terms.filter((t) => !q || `${t.term} ${t.simple} ${t.technical}`.toLowerCase().includes(q.toLowerCase()));
  const letters = [...new Set(terms.map((t) => t.term[0].toUpperCase()))];
  return (
    <div>
      <div className="sticky top-16 z-10 -mx-4 mb-6 bg-[var(--bg)]/90 px-4 py-3 backdrop-blur lg:top-28">
        <div className="relative max-w-xl"><Search size={16} className="absolute left-3 top-3 muted" /><input className="input pl-9" placeholder="Filter terms… (e.g. DMO, retriever, subagent)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter glossary" /></div>
        <div className="mt-2 flex flex-wrap gap-1 text-xs">{letters.map((l) => <a key={l} href={`#letter-${l}`} className="rounded px-1.5 py-0.5 hover:bg-[var(--surface-2)]">{l}</a>)}</div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((t, i) => {
          const first = i === 0 || list[i - 1].term[0].toUpperCase() !== t.term[0].toUpperCase();
          return (
            <article key={t.id} id={t.id} className="card scroll-mt-48 p-5 target:ring-2 target:ring-brand-500">
              {first && <span id={`letter-${t.term[0].toUpperCase()}`} className="block scroll-mt-48" />}
              <h2 className="text-lg font-bold">{t.term}</h2>
              <p className="mt-1 font-medium">{t.simple}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div><dt className="text-xs font-semibold uppercase tracking-wide muted">Technical</dt><dd>{t.technical}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide muted">Example</dt><dd>{t.example}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide muted">Real-world use case</dt><dd>{t.usecase}</dd></div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.related.filter((r) => byId[r]).map((r) => <a key={r} href={`#${r}`} className="chip hover:border-brand-500">{byId[r].term}</a>)}
              </div>
              {t.lessons.length > 0 && <p className="mt-3 text-xs muted">Taught in: {t.lessons.filter((l) => lessonTitles[l]).map((l, j) => <span key={l}>{j > 0 && " · "}<Link className="underline" href={`/lessons/${l}`}>{lessonTitles[l]}</Link></span>)}</p>}
            </article>
          );
        })}
      </div>
      {!list.length && <p className="muted">No terms match “{q}”.</p>}
    </div>
  );
}
