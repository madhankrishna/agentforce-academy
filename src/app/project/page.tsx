import Link from "next/link";
import { Download, Info, ArrowRight } from "lucide-react";
import { getProject } from "@/lib/data";
import { PageHeader, Container } from "@/components/ui";
import { TaskProgress } from "./task-progress";

export const revalidate = 3600;
export const metadata = { title: "Real-world project: AI-powered retail assistant" };

export default async function ProjectPage() {
  const p = await getProject();
  return (
    <div>
      <PageHeader eyebrow={`Real-world project · ${p.company}`} title={p.title}>{p.scenario}</PageHeader>
      <Container className="space-y-10 py-10">
        <p className="flex gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm"><Info size={17} className="mt-0.5 shrink-0" />{p.simulationNote}</p>
        <section>
          <h2 className="text-xl font-bold">Meet Priya Sharma — five systems, five records</h2>
          <p className="mt-1 text-sm muted">Download the sample datasets. They contain deliberate inconsistencies (case, phone formats, typos, a shared household phone) for you to resolve.</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {p.samples.map((s) => (
              <li key={s.file}><a href={`/api/project-sample/${s.file}`} className="card card-hover flex items-center gap-3 p-4">
                <Download size={18} className="text-brand-600" /><span><span className="block font-mono text-sm font-semibold">{s.file}</span><span className="text-xs muted">{s.system} · {s.description}</span></span>
              </a></li>
            ))}
            <li><a href="/api/project-sample/dataset.sql" className="card card-hover flex items-center gap-3 p-4"><Download size={18} className="text-violet-600" /><span><span className="block font-mono text-sm font-semibold">dataset.sql</span><span className="text-xs muted">Simulated unified dataset used by the SQL Lab</span></span></a></li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">Five phases — each with Admin and Developer approaches</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {p.phases.map((ph) => {
              const own = ph.tasks.filter((t) => t.mode !== "org");
              return (
                <Link key={ph.id} href={`/project/${ph.id}`} className="card card-hover flex flex-col p-5">
                  <span className="text-xs font-bold text-brand-600">PHASE {ph.number}</span>
                  <h3 className="mt-1 text-lg font-bold">{ph.title}</h3>
                  <p className="mt-1 flex-1 text-sm muted">{ph.summary}</p>
                  <p className="mt-3 text-xs muted">{ph.tasks.length} tasks</p>
                  <TaskProgress ids={own.map((t) => t.id)} />
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">Open phase <ArrowRight size={14} /></span>
                </Link>
              );
            })}
          </div>
        </section>
      </Container>
    </div>
  );
}
