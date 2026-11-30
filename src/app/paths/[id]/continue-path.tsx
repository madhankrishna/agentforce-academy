"use client";
import Link from "next/link";
import { useCompleted } from "@/components/progress-bits";
import { useMounted } from "@/lib/local-progress";

export function ContinuePath({ slugs, mode }: { slugs: string[]; mode: string }) {
  const done = useCompleted();
  const mounted = useMounted();
  const next = slugs.find((s) => !done.has(s)) ?? slugs[0];
  if (!next) return null;
  const started = mounted && slugs.some((s) => done.has(s));
  return <Link className="btn-primary" href={`/lessons/${next}?path=${mode}`}>{started ? "Continue path →" : "Start path →"}</Link>;
}
