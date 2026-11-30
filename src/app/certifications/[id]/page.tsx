import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Info } from "lucide-react";
import { getCerts } from "@/lib/data";
import { allLessonRefs } from "@/lib/content";
import { PageHeader, Container } from "@/components/ui";
import { Quiz } from "@/components/learn/quiz";

export const dynamic = "force-dynamic";

export default async function CertPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getCerts();
  const c = d.certifications.find((x) => x.id === id);
  if (!c) notFound();
  const refs = await allLessonRefs();
  const title = (s: string) => refs.find((r) => r.slug === s)?.title ?? s;
  return (
    <div>
      <PageHeader eyebrow="Certification preparation" title={c.name} actions={<a href={c.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">Official page <ExternalLink size={14} /></a>}>
        {c.formerly && <>Formerly <em>{c.formerly}</em>. </>}{c.audience}
      </PageHeader>
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold">Exam objectives & topic breakdown</h2>
            {c.domainsNote && <p className="mt-2 rounded-lg bg-amber-500/10 p-3 text-sm">{c.domainsNote}</p>}
            <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-sm">
              <thead><tr className="text-left muted"><th className="py-2">Domain</th><th>Weight</th><th>What to know</th><th>Academy lessons</th></tr></thead>
              <tbody>{c.domains.map((dm) => (
                <tr key={dm.name} className="border-t border-[var(--border)] align-top">
                  <td className="py-2.5 pr-3 font-semibold">{dm.name}</td><td className="pr-3 tabular-nums">{dm.weight}%</td><td className="pr-3">{dm.topics}</td>
                  <td>{dm.lessons.length ? dm.lessons.map((l) => <Link key={l} href={`/lessons/${l}`} className="block text-brand-700 underline dark:text-brand-300">{title(l)}</Link>) : <span className="muted">Planned</span>}</td>
                </tr>))}</tbody>
            </table></div>
            {c.notExpected && <p className="mt-3 text-sm"><strong>Not expected (per exam guide):</strong> {c.notExpected.join(", ")}.</p>}
          </section>
          <section>
            <h2 className="text-xl font-bold">4-week study plan</h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">{c.studyPlan.map((w) => <li key={w.week} className="card p-4"><p className="text-xs font-bold text-brand-600">WEEK {w.week}</p><p className="font-semibold">{w.focus}</p><ul className="mt-2 list-disc pl-5 text-sm muted">{w.do.map((x) => <li key={x}>{x}</li>)}</ul></li>)}</ol>
          </section>
          <section>
            <h2 className="text-xl font-bold">Revision notes</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">{c.revision.map((r) => <li key={r}>{r}</li>)}</ul>
          </section>
          <section>
            <h2 className="text-xl font-bold">Readiness assessment</h2>
            <p className="mt-1 flex items-center gap-2 text-sm muted"><Info size={14} /> Independently written practice questions — not official exam content. Aim for ≥ 80% before booking.</p>
            <div className="mt-4"><Quiz quizKey={`cert:${c.id}`} questions={c.practice.map((p) => ({ q: `[${p.domain}] ${p.q}`, options: p.options }))} passMark={80} title="readiness assessment" /></div>
          </section>
        </div>
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="card p-5 text-sm">
            <h2 className="font-bold">Exam logistics</h2>
            <dl className="mt-3 space-y-2">{Object.entries(c.logistics).filter(([k]) => k !== "source").map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wide muted">{k}</dt><dd>{v}</dd></div>)}</dl>
            <p className="mt-4 text-xs muted">{c.logistics.source}</p>
          </div>
        </aside>
      </Container>
    </div>
  );
}
