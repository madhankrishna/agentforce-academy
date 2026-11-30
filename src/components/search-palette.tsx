"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

type Hit = { id: string; title: string; href: string; type: string; snippet?: string };

export function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [idx, setIdx] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);
  useEffect(() => {
    if (!q.trim()) return setHits([]);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        setHits((await r.json()).hits ?? []);
        setIdx(0);
      } catch {}
    }, 120);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const go = (h: Hit) => { setOpen(false); setQ(""); router.push(h.href); };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-secondary h-9 gap-2 px-3 py-0 text-[13px] font-medium" aria-label="Search the academy">
        <Search size={15} />
        <span className="hidden md:inline muted">Search lessons, terms…</span>
        <kbd className="hidden rounded border border-[var(--border)] px-1.5 text-[10px] muted md:inline">⌘K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/50 p-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Search" className="card w-full max-w-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-4">
              <Search size={18} className="muted" />
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lessons, glossary, interview questions…"
                className="h-14 w-full bg-transparent text-[15px] outline-none"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, hits.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                  if (e.key === "Enter" && hits[idx]) go(hits[idx]);
                }} aria-label="Search query" />
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
              {!q && <li className="px-3 py-6 text-center text-sm muted">Try “identity resolution”, “InvocableMethod”, “retriever”, “DMO”…</li>}
              {q && !hits.length && <li className="px-3 py-6 text-center text-sm muted">No results for “{q}”.</li>}
              {hits.map((h, i) => (
                <li key={h.id} role="option" aria-selected={i === idx}>
                  <button onMouseEnter={() => setIdx(i)} onClick={() => go(h)} className={`w-full rounded-lg px-3 py-2.5 text-left ${i === idx ? "bg-[var(--surface-2)]" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span className="chip text-[10px] uppercase">{h.type}</span>
                      <span className="text-sm font-medium">{h.title}</span>
                    </div>
                    {h.snippet && <p className="mt-1 line-clamp-1 text-xs muted">{h.snippet}</p>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
