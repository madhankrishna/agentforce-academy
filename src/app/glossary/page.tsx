import { getGlossary } from "@/lib/data";
import { allLessonRefs } from "@/lib/content";
import { PageHeader, Container } from "@/components/ui";
import { GlossaryClient } from "./glossary-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Glossary" };

export default async function GlossaryPage() {
  const terms = await getGlossary();
  const refs = await allLessonRefs();
  const lessonTitles = Object.fromEntries(refs.filter((r) => r.status === "full").map((r) => [r.slug, r.title]));
  return (
    <div>
      <PageHeader eyebrow="Knowledge base" title="Salesforce Data 360 & Agentforce glossary">{terms.length} terms — each with a plain-English definition, technical explanation, example, use case, related concepts and links to the lessons that teach it.</PageHeader>
      <Container className="py-10"><GlossaryClient terms={[...terms].sort((a, b) => a.term.localeCompare(b.term))} lessonTitles={lessonTitles} /></Container>
    </div>
  );
}
