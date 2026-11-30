import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, ShieldCheck, AlertTriangle, ExternalLink, Users } from "lucide-react";
import { getLesson, findLessonRef, fullLessonSequence, getCurriculum, allLessonRefs } from "@/lib/content";
import { getGlossary } from "@/lib/data";
import { LESSON_SECTIONS } from "@/lib/content-types";
import { Markdown } from "@/components/markdown";
import { LevelBadge, StatusBadge, Container } from "@/components/ui";
import { CheckpointBox } from "@/components/learn/checkpoint";
import { StorageHint } from "@/components/storage-notice";
import { Quiz } from "@/components/learn/quiz";
import { LessonTracker, BookmarkButton, NotesPanel, CompleteButton, ApproachTabs, CheckpointStatusList } from "@/components/learn/lesson-client";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = await getLesson((await params).slug);
  return l ? { title: l.title, description: l.objectives.join(" ") } : {};
}

export default async function LessonPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ path?: string }> }) {
  const { slug } = await params;
  const { path } = await searchParams;
  const lesson = await getLesson(slug);
  if (!lesson) notFound();
  const ref = await findLessonRef(slug);
  const curriculum = await getCurriculum();
  const seq = await fullLessonSequence();
  const refs = await allLessonRefs();
  const partSlugs = { A: refs.filter((r) => r.part === "A").map((r) => r.slug), B: refs.filter((r) => r.part === "B").map((r) => r.slug) };
  const idx = seq.findIndex((l) => l.slug === slug);
  const next = idx >= 0 ? seq[idx + 1] : undefined;
  const glossary = (await getGlossary()).filter((g) => lesson.related.includes(g.id));
  const part = curriculum.parts.find((p) => p.id === ref?.module.part);

  const bodyById = new Map(lesson.sections.map((s) => [s.id, s]));
  const tocIds = LESSON_SECTIONS.filter((s) =>
    s.id === "objectives" || s.id === "checkpoint" || s.id === "complete" || (s.id === "interview" && lesson.interview.length) || bodyById.has(s.id)
  ).filter((s) => s.id !== "developer"); // admin+developer render together as tabs
  const toc = tocIds.map((s) => ({ id: s.id, title: s.id === "admin" ? "Admin & Developer approach" : s.title }));
  const placed = new Set<string>();
  const cpFor = (sectionId: string) => lesson.checkpoints.filter((c) => c.after === sectionId || (sectionId === "admin" && c.after === "developer"));
  const renderCps = (sectionId: string) =>
    cpFor(sectionId).map((c) => {
      placed.add(c.id);
      return <CheckpointBox key={c.id} slug={slug} cp={{ id: c.id, question: c.question, kind: c.kind, starter: c.starter, passScore: c.passScore }} />;
    });
  const defaultTab = path === "developer" || (!lesson.roles.includes("admin")) ? "developer" : "admin";

  return (
    <div>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]">
        <Container className="py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-xs muted">
            <Link href={`/${part?.section ?? ""}`} className="hover:underline">{part?.title}</Link> <span aria-hidden>›</span>{" "}
            <Link href={`/modules/${ref?.module.id}`} className="hover:underline">Module {ref?.module.number}: {ref?.module.title}</Link>
          </nav>
          <h1 className="mt-3 max-w-4xl text-2xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <LevelBadge level={lesson.level} />
            <StatusBadge status={lesson.featureStatus} />
            <span className="chip"><Clock size={12} /> {lesson.duration} min</span>
            <span className="chip"><Users size={12} /> {lesson.roles.join(" · ")}</span>
            <span className="chip"><ShieldCheck size={12} /> Verified {lesson.verifiedOn}</span>
            {lesson.releaseTag && <span className="chip">Release: {lesson.releaseTag}</span>}
            <span className="ml-auto"><BookmarkButton href={`/lessons/${slug}`} title={lesson.title} /></span>
          </div>
          {lesson.statusNote && <p className="mt-4 max-w-4xl rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 text-sm"><strong>Terminology & availability:</strong> {lesson.statusNote}</p>}
          {lesson.outdatedNote && <p className="mt-3 flex max-w-4xl gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm"><AlertTriangle size={16} className="mt-0.5 shrink-0" /><span><strong>Flagged as possibly outdated.</strong> {lesson.outdatedNote}</span></p>}
        </Container>
      </div>

      <Container className="grid gap-10 py-10 lg:grid-cols-[230px_minmax(0,1fr)_260px]">
        <aside className="hidden lg:block"><div className="sticky top-32"><Suspense><LessonTracker slug={slug} sections={toc} /></Suspense></div></aside>

        <article className="min-w-0">
          <Section id="objectives" n={1} title="Learning objectives">
            <ul className="grid gap-2 sm:grid-cols-2">
              {lesson.objectives.map((o) => <li key={o} className="card flex gap-2 p-3 text-sm"><span className="text-brand-600">◆</span>{o}</li>)}
            </ul>
          </Section>

          {toc.filter((t) => !["objectives", "checkpoint", "assessment", "interview", "complete"].includes(t.id)).map((t) => {
            const n = toc.findIndex((x) => x.id === t.id) + 1;
            if (t.id === "admin") {
              const a = bodyById.get("admin"), d = bodyById.get("developer");
              return (
                <Section key="admin" id="admin" n={n} title="Admin & Developer approach">
                  <ApproachTabs defaultTab={defaultTab} admin={a ? <Markdown>{a.markdown}</Markdown> : <p className="muted">No admin-specific steps for this lesson.</p>} developer={d ? <Markdown>{d.markdown}</Markdown> : <p className="muted">No developer-specific steps for this lesson.</p>} />
                  {renderCps("admin")}
                </Section>
              );
            }
            const s = bodyById.get(t.id)!;
            return (
              <Section key={t.id} id={t.id} n={n} title={s.title}>
                <Markdown>{s.markdown}</Markdown>
                {renderCps(t.id)}
              </Section>
            );
          })}

          <Section id="checkpoint" n={toc.findIndex((x) => x.id === "checkpoint") + 1} title="Knowledge checkpoint">
            {lesson.checkpoints.filter((c) => !placed.has(c.id)).map((c) => (
              <CheckpointBox key={c.id} slug={slug} cp={{ id: c.id, question: c.question, kind: c.kind, starter: c.starter, passScore: c.passScore }} />
            ))}
            <CheckpointStatusList slug={slug} checkpoints={lesson.checkpoints.map((c) => ({ id: c.id, question: c.question }))} />
          </Section>

          {bodyById.get("assessment") || lesson.quiz.length ? (
            <Section id="assessment" n={toc.findIndex((x) => x.id === "assessment") + 1} title="Practical assessment">
              {bodyById.get("assessment") && <Markdown>{bodyById.get("assessment")!.markdown}</Markdown>}
              {lesson.quiz.length > 0 && <Quiz quizKey={`lesson:${slug}`} questions={lesson.quiz.map((q) => ({ q: q.q, options: q.options }))} />}
            </Section>
          ) : null}

          {lesson.interview.length > 0 && (
            <Section id="interview" n={toc.findIndex((x) => x.id === "interview") + 1} title="Interview questions">
              <div className="space-y-2">
                {lesson.interview.map((q, i) => (
                  <details key={i} className="card group p-4">
                    <summary className="cursor-pointer list-none font-medium"><span className="chip mr-2 capitalize">{q.level}</span>{q.q}</summary>
                    <p className="mt-3 text-sm leading-relaxed">{q.a}</p>
                  </details>
                ))}
              </div>
            </Section>
          )}

          <Section id="complete" n={toc.length} title="Lesson completion">
            <p className="mb-4 text-sm muted">To complete this lesson: pass every knowledge checkpoint and score at least 70% on the practical assessment.</p>
            <div className="mb-4"><StorageHint /></div>
            <CompleteButton slug={slug} checkpointIds={lesson.checkpoints.map((c) => c.id)} hasQuiz={lesson.quiz.length > 0} partSlugs={partSlugs} nextHref={next ? `/lessons/${next.slug}` : undefined} />
          </Section>

          {lesson.references.length > 0 && (
            <div className="mt-12 rounded-2xl border border-[var(--border)] p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider">Further reading & official references</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {lesson.references.map((r) => (
                  <li key={r.url} className="flex items-start gap-2">
                    <span className="chip shrink-0 text-[10px] uppercase">{r.kind}</span>
                    <a className="text-brand-700 hover:underline dark:text-brand-300" href={r.url} target="_blank" rel="noopener noreferrer">{r.title} <ExternalLink size={11} className="inline" /></a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs muted">Verified against these sources on {lesson.verifiedOn}.</p>
            </div>
          )}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          <NotesPanel slug={slug} />
          {glossary.length > 0 && (
            <div className="card p-4">
              <p className="mb-2 text-sm font-semibold">Key terms</p>
              <ul className="space-y-2 text-[13px]">
                {glossary.map((g) => <li key={g.id}><Link className="font-medium text-brand-700 hover:underline dark:text-brand-300" href={`/glossary#${g.id}`}>{g.term}</Link><p className="muted">{g.simple}</p></li>)}
              </ul>
            </div>
          )}
          {next && <Link href={`/lessons/${next.slug}`} className="card card-hover block p-4 text-sm"><span className="text-xs muted">Up next</span><br /><strong>{next.title}</strong></Link>}
        </aside>
      </Container>
    </div>
  );
}

function Section({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <section id={`s-${id}`} className="scroll-mt-32 border-b border-[var(--border)] py-8 first:pt-0 last:border-0" aria-labelledby={`h-${id}`}>
      <h2 id={`h-${id}`} className="mb-4 flex items-baseline gap-3 text-xl font-bold tracking-tight sm:text-2xl">
        <span className="text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-400">{String(n).padStart(2, "0")}</span>{title}
      </h2>
      {children}
    </section>
  );
}
