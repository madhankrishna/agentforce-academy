import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { getCerts } from "@/lib/data";
import { PageHeader, Container } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Certification preparation" };

export default async function CertsPage() {
  const d = await getCerts();
  return (
    <div>
      <PageHeader eyebrow="Certification preparation" title="Prepare for Salesforce AI & data certifications">Objectives, topic breakdowns, study plans, revision notes and readiness assessments — mapped to academy lessons.</PageHeader>
      <Container className="py-10">
        <p className="mb-8 flex gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm"><Info size={17} className="mt-0.5 shrink-0" />{d.disclaimer} Verified {d.verifiedOn}.</p>
        <div className="grid gap-5 md:grid-cols-2">
          {d.certifications.map((c) => (
            <Link key={c.id} href={`/certifications/${c.id}`} className="card card-hover p-6">
              <h2 className="text-xl font-bold">{c.name}</h2>
              {c.formerly && <p className="text-xs muted">Formerly {c.formerly}</p>}
              <p className="mt-3 text-sm muted">{c.audience}</p>
              <div className="mt-4 space-y-1.5">
                {c.domains.map((dm) => (
                  <div key={dm.name} className="flex items-center gap-2 text-xs">
                    <span className="w-48 shrink-0 truncate">{dm.name}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded bg-[var(--surface-2)]"><span className="block h-full bg-brand-500" style={{ width: `${dm.weight * 2.5}%` }} /></span>
                    <span className="w-8 text-right tabular-nums">{dm.weight}%</span>
                  </div>
                ))}
              </div>
              {c.domainsNote && <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">{c.domainsNote}</p>}
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">Open prep plan <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
        <h2 className="mt-12 text-lg font-bold">Related certifications</h2>
        <ul className="mt-3 space-y-2 text-sm">{d.related.map((r) => <li key={r.name}><strong>{r.name}</strong> — <span className="muted">{r.note}</span></li>)}</ul>
      </Container>
    </div>
  );
}
