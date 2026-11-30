import Link from "next/link";
import { Wrench, Code2, Building2, ArrowRight } from "lucide-react";
import { getCurriculum, allLessonRefs } from "@/lib/content";
import { PageHeader, Container } from "@/components/ui";
import { SlugsProgress } from "@/components/progress-bits";

export const dynamic = "force-dynamic";
export const metadata = { title: "Learning paths" };
const ICONS = { admin: Wrench, developer: Code2, architect: Building2 };

export default async function PathsPage() {
  const c = await getCurriculum();
  const refs = await allLessonRefs();
  return (
    <div>
      <PageHeader eyebrow="Learning paths" title="Three role-based paths, one shared curriculum">
        Each path selects and orders lessons from the same core curriculum and opens each lesson in the right mode — declarative exercises for admins, code, tests and debugging for developers, design decisions for consultants and architects.
      </PageHeader>
      <Container className="py-10">
        <div className="grid gap-5 lg:grid-cols-3">
          {c.paths.map((p) => {
            const Icon = ICONS[p.id];
            const slugs = p.stages.flatMap((s) => s.lessons);
            const avail = slugs.filter((s) => refs.find((r) => r.slug === s)?.status === "full");
            return (
              <Link key={p.id} href={`/paths/${p.id}`} className="card card-hover flex flex-col p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600/10 text-brand-600"><Icon size={22} /></span>
                <h2 className="mt-4 text-xl font-bold">{p.title}</h2>
                <p className="mt-1 text-sm muted">{p.tagline}</p>
                <p className="mt-4 flex-1 text-sm"><strong>Focus:</strong> {p.focus}</p>
                <p className="mt-4 text-xs muted">{p.stages.length} stages · {slugs.length} lessons</p>
                <SlugsProgress slugs={avail} className="mt-2" />
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">Open path <ArrowRight size={15} /></span>
              </Link>
            );
          })}
        </div>

        <h2 className="section-title mt-16">Admin vs Developer vs Architect — what's different?</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="text-left"><th className="p-3">Topic</th><th className="p-3">Administrator</th><th className="p-3">Developer</th><th className="p-3">Consultant / Architect</th></tr></thead>
            <tbody className="[&_td]:border-t [&_td]:border-[var(--border)] [&_td]:p-3 [&_td]:align-top">
              <tr><td className="font-semibold">Ingestion</td><td>CRM connector, data bundles, cloud storage streams</td><td>Ingestion API schemas, streaming/bulk clients, retries</td><td>Source inventory, ingest vs Zero Copy decisions</td></tr>
              <tr><td className="font-semibold">Identity</td><td>Configure match & reconciliation rules, validate</td><td>Verify with SQL on unified link objects</td><td>Unification strategy per use case, governance</td></tr>
              <tr><td className="font-semibold">Insights</td><td>Visual builder, schedules, segments</td><td>SQL calculated insights, performance</td><td>Metric definitions, cost of refresh</td></tr>
              <tr><td className="font-semibold">Agents</td><td>Agentforce Builder, subagents, Flow & prompt actions, Testing Center</td><td>Invocable Apex, callouts, Agent Script in source control, CI tests</td><td>Agent boundaries, multi-agent design, guardrails</td></tr>
              <tr><td className="font-semibold">Security</td><td>Agent user permission sets, data spaces</td><td>Sharing, user mode, Named Credentials, injection defenses</td><td>Security architecture, Trust Layer, compliance</td></tr>
              <tr><td className="font-semibold">Exercises</td><td>Declarative simulations in Admin Playground</td><td>Code review, SQL Lab, payload validation, debugging</td><td>TDDs, ADRs, architecture reviews</td></tr>
            </tbody>
          </table>
        </div>
      </Container>
    </div>
  );
}
