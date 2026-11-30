import { getInterview } from "@/lib/data";
import { allLessonRefs, getLesson } from "@/lib/content";
import { PageHeader, Container } from "@/components/ui";
import { InterviewClient } from "./interview-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Interview preparation" };

export default async function InterviewPage() {
  const data = await getInterview();
  // Merge lesson-level interview questions into the bank
  const refs = (await allLessonRefs()).filter((r) => r.status === "full");
  const extra: { id: string; track: string; type: string; q: string; a: string; keyPoints: string[]; lesson: { slug: string; title: string } }[] = [];
  for (const r of refs) {
    const l = await getLesson(r.slug);
    l?.interview.forEach((q, i) => extra.push({ id: `${r.slug}-${i}`, track: q.level, type: "lesson", q: q.q, a: q.a, keyPoints: [], lesson: { slug: r.slug, title: r.title } }));
  }
  return (
    <div>
      <PageHeader eyebrow="Interview preparation" title="From fundamentals to architect-level design">
        Four tracks with model answers, scenario and coding questions, and a timed mock-interview mode. Practice material written by this academy.
      </PageHeader>
      <Container className="py-10"><InterviewClient tracks={data.tracks} questions={[...data.questions, ...extra]} /></Container>
    </div>
  );
}
