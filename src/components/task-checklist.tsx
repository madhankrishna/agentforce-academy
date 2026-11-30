"use client";
import clsx from "clsx";
import { useProgress, useMounted, update, award } from "@/lib/local-progress";

const MODE = { design: "Design deliverable", simulated: "Simulated in academy", org: "In your Salesforce org" } as const;

export function TaskChecklist({ tasks, phase1Tasks }: { tasks: { id: string; label: string; mode: keyof typeof MODE }[]; phase1Tasks?: string[] }) {
  const done = useProgress().projectTasks;
  const mounted = useMounted();
  function toggle(id: string) {
    update((st) => {
      st.projectTasks = st.projectTasks.includes(id) ? st.projectTasks.filter((t) => t !== id) : [...st.projectTasks, id];
      if (phase1Tasks?.length && phase1Tasks.every((t) => st.projectTasks.includes(t))) award(st, "project-phase-1");
      return st;
    });
  }
  return (
    <ul className="space-y-2">
      {tasks.map((t) => {
        const on = mounted && done.includes(t.id);
        return (
          <li key={t.id}>
            <label className={clsx("card flex cursor-pointer items-start gap-3 p-3.5 text-sm", on && "border-emerald-500/40 bg-emerald-500/5")}>
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={on} onChange={() => toggle(t.id)} />
              <span className="flex-1">{t.label}</span>
              <span className={clsx("chip shrink-0 text-[10px]", t.mode === "org" && "border-violet-500/40 text-violet-700 dark:text-violet-300", t.mode === "simulated" && "border-amber-500/40 text-amber-700 dark:text-amber-300")}>{MODE[t.mode]}</span>
            </label>
          </li>
        );
      })}
      <li className="text-xs muted">Ticks are saved in this browser.</li>
    </ul>
  );
}
