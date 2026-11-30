"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

const LABELS = {
  executable: { text: "Executable Salesforce code", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  illustrative: { text: "Illustrative — adapt names to your org", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
} as const;

export function CodeBlock({ raw, lang, title, label, children }: { raw: string; lang: string; title?: string; label?: keyof typeof LABELS; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="my-5 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1220] text-[13px] text-slate-100 shadow-sm">
      <figcaption className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-[#111829] px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">{lang || "code"}</span>
        {title && <span className="truncate text-xs font-medium text-slate-200">{title}</span>}
        {label && <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${LABELS[label].cls}`}>{LABELS[label].text}</span>}
        <button
          className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-300 hover:bg-white/10"
          onClick={async () => { await navigator.clipboard.writeText(raw); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
          aria-label="Copy code">
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono leading-relaxed">{children}</pre>
    </figure>
  );
}
