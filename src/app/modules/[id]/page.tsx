import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurriculum, getModule } from "@/lib/content";
import { PageHeader, Container, LevelBadge } from "@/components/ui";
import { LessonList } from "@/components/curriculum";

export const dynamic = "force-dynamic";

export default async function ModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = await getModule(id);
  if (!m) notFound();
  const c = await getCurriculum();
  const part = c.parts.find((p) => p.id === m.part)!;
  const siblings = c.modules.filter((x) => x.part === m.part);
  const i = siblings.findIndex((x) => x.id === m.id);
  return (
    <div>
      <PageHeader eyebrow={`${part.title} · Module ${m.number}`} title={m.title} actions={<LevelBadge level={m.level} />}>{m.summary}</PageHeader>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_280px]">
        <LessonList m={m} />
        <aside className="space-y-3 text-sm">
          <div className="card p-4">
            <p className="font-semibold">Every interactive lesson includes</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 muted">
              <li>Objectives, concept, business scenario</li><li>Architecture diagram</li><li>Step-by-step implementation</li>
              <li>Separate Admin & Developer approaches</li><li>Mistakes, troubleshooting, best practices</li>
              <li>Hands-on lab & graded checkpoints</li><li>Assessment & interview questions</li>
            </ul>
          </div>
          <div className="flex gap-2">
            {i > 0 && <Link href={`/modules/${siblings[i - 1].id}`} className="btn-secondary flex-1 py-2">← Module {siblings[i - 1].number}</Link>}
            {i < siblings.length - 1 && <Link href={`/modules/${siblings[i + 1].id}`} className="btn-secondary flex-1 py-2">Module {siblings[i + 1].number} →</Link>}
          </div>
        </aside>
      </Container>
    </div>
  );
}
