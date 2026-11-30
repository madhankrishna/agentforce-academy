import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { getCurriculum, allLessonRefs } from "@/lib/content";
import { PageHeader, Container, LevelBadge } from "@/components/ui";
import { DoneIcon, SlugsProgress } from "@/components/progress-bits";
import { ContinuePath } from "./continue-path";

export const dynamic = "force-dynamic";

export default async function PathPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getCurriculum();
  const p = c.paths.find((x) => x.id === id);
  if (!p) notFound();
  const refs = await allLessonRefs();
  const lessonMode = p.id === "developer" ? "developer" : "admin";
  const all = p.stages.flatMap((s) => s.lessons);
  const avail = all.filter((s) => refs.find((r) => r.slug === s)?.status === "full");
  return (
    <div>
      <PageHeader eyebrow="Learning path" title={p.title} actions={<ContinuePath slugs={avail} mode={lessonMode} />}>
        {p.tagline} <br /><span className="text-sm"><strong>Focus:</strong> {p.focus}</span>
        <span className="mt-4 block max-w-md"><SlugsProgress slugs={avail} label /></span>
      </PageHeader>
      <Container className="py-10">
        <ol className="relative space-y-10 border-l-2 border-[var(--border)] pl-6 sm:pl-8">
          {p.stages.map((s, si) => (
            <li key={s.title}>
              <span className="absolute -left-[11px] flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{si + 1}</span>
              <h2 className="text-lg font-bold">{s.title}</h2>
              <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {s.lessons.map((slug) => {
                  const r = refs.find((x) => x.slug === slug);
                  if (!r) return null;
                  return r.status === "full" ? (
                    <li key={slug}><Link href={`/lessons/${slug}?path=${lessonMode}`} className="card card-hover flex items-center gap-3 p-4">
                      <DoneIcon slug={slug} size={24} />
                      <span className="min-w-0 flex-1"><span className="block text-xs muted">{r.moduleTitle}</span><span className="font-semibold">{r.title}</span></span>
                      <LevelBadge level={r.level} />
                    </Link></li>
                  ) : (
                    <li key={slug} className="flex items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] p-4">
                      <CalendarClock className="shrink-0 muted" />
                      <span className="min-w-0 flex-1"><span className="block text-xs muted">{r.moduleTitle} · outline (later milestone)</span><span className="font-medium">{r.title}</span></span>
                      <LevelBadge level={r.level} />
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </Container>
    </div>
  );
}
