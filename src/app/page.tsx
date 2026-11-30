import Link from "next/link";
import { ArrowRight, Database, Bot, Wrench, Code2, Building2, FlaskConical, Terminal, Trophy, BookOpen, Sparkles, Layers, GitMerge, LineChart, Send, ShieldCheck } from "lucide-react";
import { getCurriculum, allLessonRefs } from "@/lib/content";
import { getResources, getProject } from "@/lib/data";
import { Container, LevelBadge } from "@/components/ui";
import { StartButton, HomeProgress } from "@/components/home-progress";

export const revalidate = 3600;

export default async function Home() {
  const [c, refs, res, project] = await Promise.all([getCurriculum(), allLessonRefs(), getResources(), getProject()]);
  const firstFull = refs.find((r) => r.status === "full");
  const totalLessons = refs.length;
  const fullCount = refs.filter((r) => r.status === "full").length;

  return (
    <div>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-10 h-[420px] w-[420px] rounded-full bg-violet-500/15 blur-3xl" />
        <Container className="relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="chip border-brand-500/30 bg-brand-500/10 text-brand-700 dark:text-brand-300"><Sparkles size={13} /> Updated for Data 360 & subagents · verified {c.verifiedOn}</p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Master Salesforce <span className="bg-gradient-to-r from-brand-500 to-violet-500 bg-clip-text text-transparent">Agentforce</span> &amp; Data Cloud.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed muted">
              Learn Salesforce AI, unified customer data, intelligent agents, and enterprise implementation through structured lessons and real-world projects.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <StartButton firstSlug={firstFull?.slug ?? "dc-intro-data-360"} />
              <Link href="/paths" className="btn-secondary px-5 py-3 text-[15px]">Explore Learning Paths</Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 text-sm">
              <div><dt className="muted">Modules</dt><dd className="text-2xl font-bold">{c.modules.length}</dd></div>
              <div><dt className="muted">Lessons mapped</dt><dd className="text-2xl font-bold">{totalLessons}</dd></div>
              <div><dt className="muted">Interactive now</dt><dd className="text-2xl font-bold">{fullCount}</dd></div>
            </dl>
          </div>
          <HeroVisual />
        </Container>
      </section>

      {/* ---------------- 1. FEATURED PATHS ---------------- */}
      <Container className="py-20">
        <SectionHead eyebrow="Featured learning paths" title="Pick the path that matches your role">Same rigorous curriculum, three different journeys — never one undifferentiated track.</SectionHead>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {c.paths.map((p) => {
            const Icon = p.id === "admin" ? Wrench : p.id === "developer" ? Code2 : Building2;
            return (
              <Link key={p.id} href={`/paths/${p.id}`} className="card card-hover p-6">
                <Icon className="text-brand-600" />
                <h3 className="mt-3 text-lg font-bold">{p.title}</h3>
                <p className="mt-1 text-sm muted">{p.tagline}</p>
                <p className="mt-4 text-xs muted">{p.stages.length} stages · {p.stages.reduce((n, s) => n + s.lessons.length, 0)} lessons</p>
              </Link>
            );
          })}
        </div>
      </Container>

      {/* ---------------- 2. ROADMAP ---------------- */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-20">
        <Container>
          <SectionHead eyebrow="Beginner → expert" title="A roadmap that never skips the foundations">Every level builds on the previous one. Advanced topics only appear after the concepts they depend on.</SectionHead>
          <ol className="mt-10 grid gap-4 md:grid-cols-4">
            {c.levels.map((lv, i) => {
              const mods = c.modules.filter((m) => m.level === lv.id);
              return (
                <li key={lv.id} className="relative rounded-2xl border border-[var(--border)] p-5">
                  <span className="text-xs font-bold text-brand-600">STEP {i + 1}</span>
                  <h3 className="mt-1 text-lg font-bold">{lv.label}</h3>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {mods.map((m) => <li key={m.id}><Link href={`/modules/${m.id}`} className="hover:text-brand-600">{m.number}. {m.title}</Link></li>)}
                  </ul>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      {/* ---------------- 3 & 4. CURRICULA ---------------- */}
      <Container className="grid gap-8 py-20 lg:grid-cols-2">
        {(["A", "B"] as const).map((part) => {
          const p = c.parts.find((x) => x.id === part)!;
          const Icon = part === "A" ? Database : Bot;
          return (
            <div key={part} className="card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white"><Icon size={21} /></span>
                <div><p className="eyebrow">{part === "A" ? "Data 360 curriculum" : "Agentforce curriculum"}</p><h2 className="text-xl font-bold">{p.title}</h2></div>
              </div>
              <ul className="mt-6 divide-y divide-[var(--border)]">
                {c.modules.filter((m) => m.part === part).map((m) => (
                  <li key={m.id}><Link href={`/modules/${m.id}`} className="flex items-center gap-3 py-2.5 text-sm hover:text-brand-600">
                    <span className="w-7 font-mono text-xs muted">{String(m.number).padStart(2, "0")}</span>
                    <span className="flex-1 font-medium">{m.title}</span>
                    {m.lessons.some((l) => l.status === "full") && <span className="chip text-[10px] text-brand-700 dark:text-brand-300">interactive</span>}
                    <LevelBadge level={m.level} />
                  </Link></li>
                ))}
              </ul>
              <Link href={`/${p.section}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">View curriculum <ArrowRight size={15} /></Link>
            </div>
          );
        })}
      </Container>

      {/* ---------------- 5. ADMIN VS DEV ---------------- */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <SectionHead eyebrow="Admin vs Developer" title="Two approaches inside every lesson">
            Each lesson shows the declarative way and the code way side by side — plus role-specific labs. Learn your lane, understand the other.
          </SectionHead>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] p-5">
              <Wrench className="text-emerald-600" /><h3 className="mt-2 font-bold">Administrator</h3>
              <ul className="mt-2 space-y-1 text-sm muted"><li>Data streams & mapping</li><li>Identity resolution rulesets</li><li>Segments & activation</li><li>Agentforce Builder & subagents</li><li>Flow actions & Prompt Builder</li><li>Agent user permissions</li></ul>
            </div>
            <div className="rounded-2xl border border-[var(--border)] p-5">
              <Code2 className="text-violet-600" /><h3 className="mt-2 font-bold">Developer</h3>
              <ul className="mt-2 space-y-1 text-sm muted"><li>Ingestion & Query APIs</li><li>Calculated-insight SQL</li><li>Invocable Apex actions</li><li>Callouts & Named Credentials</li><li>Tests, mocks & debugging</li><li>Agent Script & CI/CD</li></ul>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- 6. FEATURED PROJECT ---------------- */}
      <Container className="py-20">
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-brand-950 via-[#141b3a] to-[#2a1650] p-8 text-white sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">Featured real-world project</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight">{project.title}</h2>
          <p className="mt-3 max-w-2xl text-slate-300">Unify Priya Sharma across web, OMS, Service Cloud, marketing and the mobile app — then build an AI retail assistant that checks orders, recommends products, creates cases and escalates with full context.</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-5">
            {project.phases.map((ph) => (
              <li key={ph.id} className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                <span className="text-xs text-brand-300">Phase {ph.number}</span>
                <p className="mt-1 text-sm font-semibold">{ph.title}</p>
              </li>
            ))}
          </ol>
          <Link href="/project" className="btn mt-8 bg-white text-slate-900 hover:bg-slate-100">Start the project <ArrowRight size={16} /></Link>
        </div>
      </Container>

      {/* ---------------- 7 & 8. LABS + INTERVIEW ---------------- */}
      <Container className="grid gap-6 pb-20 md:grid-cols-2 lg:grid-cols-4">
        <Feature href="/playground/developer" icon={<Terminal />} title="Developer Playground" text="Apex code review with an analyzer, a runnable SQL Lab, JSON payload validation and debugging scenarios." />
        <Feature href="/playground/admin" icon={<FlaskConical />} title="Admin Playground" text="Simulated configuration: data streams, identity resolution, subagent routing and least-privilege agent users." />
        <Feature href="/interview" icon={<BookOpen />} title="Interview Preparation" text="Beginner to architect tracks with model answers, scenario questions and timed mock interviews." />
        <Feature href="/certifications" icon={<Trophy />} title="Certification Prep" text="Agentforce Specialist and Data 360 Consultant: objectives, study plans and practice — clearly labeled unofficial." />
      </Container>

      {/* ---------------- 9 & 10. RESOURCES + PROGRESS ---------------- */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)] py-20">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Latest learning resources" title="What changed recently">Terminology and product changes this academy tracks.</SectionHead>
            <ul className="mt-6 space-y-3">
              {[...res.releaseTimeline].reverse().slice(0, 4).map((r) => (
                <li key={r.item} className="flex gap-3 text-sm"><span className="w-20 shrink-0 font-mono text-xs muted">{r.date}</span><span>{r.item}</span></li>
              ))}
            </ul>
            <Link href="/resources" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">All resources <ArrowRight size={15} /></Link>
          </div>
          <div>
            <SectionHead eyebrow="Your learning progress" title="Track every step — privately">
              Pick up exactly where you left off. Completed lessons, quiz scores, notes and bookmarks stay in your own browser.
            </SectionHead>
            <HomeProgress sequence={refs.filter((r) => r.status === "full").map((r) => ({ slug: r.slug, title: r.title }))} />
          </div>
        </Container>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (<div><p className="eyebrow">{eyebrow}</p><h2 className="section-title mt-2">{title}</h2>{children && <p className="mt-3 max-w-2xl muted">{children}</p>}</div>);
}

function Feature({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="card card-hover p-6">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/10 text-brand-600 [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      <h3 className="mt-4 font-bold">{title}</h3>
      <p className="mt-1.5 text-sm muted">{text}</p>
    </Link>
  );
}

function HeroVisual() {
  const sources = ["E-commerce", "OMS", "Service Cloud", "Marketing", "Mobile app"];
  const steps = [
    { icon: Layers, label: "Harmonize" }, { icon: GitMerge, label: "Unify" }, { icon: LineChart, label: "Analyze" }, { icon: Send, label: "Act" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
      <div className="card relative z-10 p-5 shadow-2xl shadow-brand-900/10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-sm font-bold text-white">PS</div>
          <div><p className="font-semibold">Priya Sharma</p><p className="text-xs muted">Unified Individual · 5 sources linked</p></div>
          <span className="chip ml-auto border-amber-500/40 text-amber-600">Gold</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">{sources.map((s) => <span key={s} className="chip text-[11px]">{s}</span>)}</div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl bg-[var(--surface-2)] p-2.5"><p className="muted">LTV</p><p className="text-base font-bold">401.00</p></div>
          <div className="rounded-xl bg-[var(--surface-2)] p-2.5"><p className="muted">Orders</p><p className="text-base font-bold">3</p></div>
          <div className="rounded-xl bg-[var(--surface-2)] p-2.5"><p className="muted">Open case</p><p className="text-base font-bold text-rose-500">1</p></div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-1">
          {steps.map(({ icon: I, label }) => <div key={label} className="flex flex-1 flex-col items-center gap-1 text-[10px] muted"><I size={15} className="text-brand-600" />{label}</div>)}
        </div>
      </div>
      <div className="card relative z-20 -mt-6 ml-10 p-4 shadow-xl sm:ml-16">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300"><Bot size={14} /> Retail Assistant · Order Status</p>
        <p className="mt-2 text-sm">Hi Priya — order <strong>SO-10045</strong> is delayed (promised 18 Nov). As a Gold member you can get a free express reship. Shall I arrange it?</p>
        <p className="mt-2 flex items-center gap-1 text-[10px] muted"><ShieldCheck size={11} /> Grounded in Data 360 profile · Get Order Status action</p>
      </div>
    </div>
  );
}
