import { getCurriculum } from "@/lib/content";
import { PageHeader, Container } from "./ui";
import { ModuleCard } from "./curriculum";

export async function PartPage({ part, intro }: { part: "A" | "B" | "C"; intro: React.ReactNode }) {
  const c = await getCurriculum();
  const p = c.parts.find((x) => x.id === part)!;
  const mods = c.modules.filter((m) => m.part === part);
  const total = mods.reduce((n, m) => n + m.lessons.length, 0);
  const full = mods.reduce((n, m) => n + m.lessons.filter((l) => l.status === "full").length, 0);
  return (
    <div>
      <PageHeader eyebrow={`Part ${part}`} title={p.title}>
        {intro}
        <p className="mt-3 text-sm">{mods.length} modules · {total} lessons · {full} interactive · terminology verified {c.verifiedOn}</p>
      </PageHeader>
      <Container className="py-10">
        {(["beginner", "intermediate", "advanced", "expert"] as const).map((lv) => {
          const list = mods.filter((m) => m.level === lv);
          if (!list.length) return null;
          return (
            <section key={lv} className="mb-10">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider muted">{lv}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((m) => <ModuleCard key={m.id} m={m} />)}</div>
            </section>
          );
        })}
      </Container>
    </div>
  );
}
