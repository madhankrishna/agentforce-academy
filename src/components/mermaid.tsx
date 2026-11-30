"use client";
import { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";

export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>("");
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: resolvedTheme === "dark" ? "dark" : "default", fontFamily: "inherit" });
        const { svg } = await mermaid.render(`m${id}${resolvedTheme ?? ""}`, chart);
        if (alive) setSvg(svg);
      } catch {
        if (alive) setErr(true);
      }
    })();
    return () => { alive = false; };
  }, [chart, id, resolvedTheme]);
  return (
    <figure className="my-5 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Architecture diagram">
      {err ? <pre className="text-xs muted">{chart}</pre> : svg ? <div className="flex justify-center [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="h-40 animate-pulse rounded-lg bg-[var(--surface-2)]" />}
    </figure>
  );
}
