import { ExternalLink } from "lucide-react";
import { getResources } from "@/lib/data";
import { PageHeader, Container } from "@/components/ui";

export const revalidate = 3600;
export const metadata = { title: "Technical resource library" };

export default async function ResourcesPage() {
  const r = await getResources();
  return (
    <div>
      <PageHeader eyebrow="Resource library" title="Official sources, curated">Primary sources are official Salesforce documentation, Salesforce Architects guidance and release notes; Trailhead is a supporting resource. Links verified {r.verifiedOn}.</PageHeader>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          {r.groups.map((g) => (
            <section key={g.title}>
              <h2 className="text-lg font-bold">{g.title}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {g.items.map((i) => (
                  <li key={i.url}><a href={i.url} target="_blank" rel="noopener noreferrer" className="card card-hover block h-full p-4">
                    <span className="chip text-[10px] uppercase">{i.kind}</span>
                    <p className="mt-2 font-semibold">{i.title} <ExternalLink size={12} className="inline" /></p>
                    {i.note && <p className="mt-1 text-xs muted">{i.note}</p>}
                  </a></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside className="space-y-6">
          <section className="card p-5">
            <h2 className="font-bold">Release & terminology timeline</h2>
            <ol className="mt-3 space-y-3 border-l border-[var(--border)] pl-4 text-sm">{[...r.releaseTimeline].reverse().map((t) => <li key={t.item}><p className="font-mono text-xs muted">{t.date}</p><p>{t.item}</p></li>)}</ol>
          </section>
        </aside>
      </Container>
    </div>
  );
}
