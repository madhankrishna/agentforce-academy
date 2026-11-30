import { notFound } from "next/navigation";
import Link from "next/link";
import { getProject, getPhaseBody } from "@/lib/data";
import { allLessonRefs } from "@/lib/content";
import { PageHeader, Container } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { TaskChecklist } from "@/components/task-checklist";

export const dynamic = "force-dynamic";

export default async function PhasePage({ params }: { params: Promise<{ phase: string }> }) {
  const { phase } = await params;
  const p = await getProject();
  const ph = p.phases.find((x) => x.id === phase);
  if (!ph) notFound();
  const body = await getPhaseBody(ph.id);
  const refs = await allLessonRefs();
  const phase1Tasks = p.phases[0].tasks.filter((t) => t.mode !== "org").map((t) => t.id);
  const i = p.phases.indexOf(ph);
  return (
    <div>
      <PageHeader eyebrow={`${p.title} · Phase ${ph.number}`} title={ph.title}>{ph.summary}</PageHeader>
      <Container className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <article className="min-w-0"><Markdown>{body}</Markdown>
          <div className="mt-10 flex justify-between gap-3">
            {i > 0 ? <Link className="btn-secondary" href={`/project/${p.phases[i - 1].id}`}>← Phase {i}</Link> : <span />}
            {i < p.phases.length - 1 && <Link className="btn-primary" href={`/project/${p.phases[i + 1].id}`}>Phase {i + 2} →</Link>}
          </div>
        </article>
        <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
          <section><h2 className="mb-3 font-bold">Phase tasks</h2><TaskChecklist tasks={ph.tasks} phase1Tasks={phase1Tasks} /></section>
          {ph.lessons.length > 0 && (
            <section className="card p-4"><h2 className="text-sm font-bold">Lessons for this phase</h2>
              <ul className="mt-2 space-y-1.5 text-sm">{ph.lessons.map((l) => <li key={l}><Link className="text-brand-700 underline dark:text-brand-300" href={`/lessons/${l}`}>{refs.find((r) => r.slug === l)?.title ?? l}</Link></li>)}</ul>
            </section>
          )}
        </aside>
      </Container>
    </div>
  );
}
