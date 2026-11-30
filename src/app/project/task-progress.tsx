"use client";
import { useProgress, useMounted } from "@/lib/local-progress";
import { ProgressBar } from "@/components/ui";

export function TaskProgress({ ids }: { ids: string[] }) {
  const done = useProgress().projectTasks;
  const mounted = useMounted();
  const pct = mounted && ids.length ? Math.round((ids.filter((i) => done.includes(i)).length / ids.length) * 100) : 0;
  return <ProgressBar value={pct} className="mt-2" />;
}
