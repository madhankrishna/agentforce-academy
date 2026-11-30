import "server-only";
import MiniSearch from "minisearch";
import { allLessonRefs, getLesson } from "./content";
import { getGlossary, getInterview, getPlayground, getCerts } from "./data";

type Doc = { id: string; title: string; body: string; href: string; type: string; snippet: string };
let cache: { at: number; ms: MiniSearch<Doc> } | null = null;

async function build() {
  const docs: Doc[] = [];
  for (const ref of await allLessonRefs()) {
    if (ref.status === "full") {
      const l = await getLesson(ref.slug);
      if (!l) continue;
      docs.push({ id: `lesson:${l.slug}`, title: l.title, href: `/lessons/${l.slug}`, type: "lesson",
        body: [l.objectives.join(" "), ...l.sections.map((s) => s.markdown.replace(/```[\s\S]*?```/g, " "))].join(" "), snippet: l.objectives[0] });
    } else {
      docs.push({ id: `planned:${ref.slug}`, title: ref.title, href: `/modules/${ref.moduleId}`, type: "planned", body: (ref.objectives ?? []).join(" "), snippet: `${ref.moduleTitle} · outline` });
    }
  }
  for (const g of await getGlossary()) docs.push({ id: `term:${g.id}`, title: g.term, href: `/glossary#${g.id}`, type: "glossary", body: `${g.simple} ${g.technical} ${g.example}`, snippet: g.simple });
  for (const q of (await getInterview()).questions) docs.push({ id: `iq:${q.id}`, title: q.q, href: `/interview?track=${q.track}#${q.id}`, type: "interview", body: q.a, snippet: `${q.track} · ${q.type}` });
  const pg = await getPlayground();
  for (const x of pg.apex) docs.push({ id: `pg:${x.id}`, title: x.title, href: `/playground/developer?tab=apex&ex=${x.id}`, type: "dev lab", body: x.brief, snippet: x.brief });
  for (const x of pg.sql) docs.push({ id: `pg:${x.id}`, title: x.title, href: `/playground/developer?tab=sql&ex=${x.id}`, type: "sql lab", body: x.prompt, snippet: x.prompt });
  for (const x of pg.admin) docs.push({ id: `pg:${x.id}`, title: x.title, href: `/playground/admin?ex=${x.id}`, type: "admin lab", body: x.brief, snippet: x.brief });
  for (const c of (await getCerts()).certifications) docs.push({ id: `cert:${c.id}`, title: c.name, href: `/certifications/${c.id}`, type: "certification", body: `${c.audience} ${c.domains.map((d) => d.name + " " + d.topics).join(" ")}`, snippet: c.audience });
  const ms = new MiniSearch<Doc>({ fields: ["title", "body"], storeFields: ["title", "href", "type", "snippet"], searchOptions: { boost: { title: 3 }, prefix: true, fuzzy: 0.15 } });
  ms.addAll(docs);
  return ms;
}

export async function search(q: string) {
  if (!cache || Date.now() - cache.at > 60_000) cache = { at: Date.now(), ms: await build() };
  return cache.ms.search(q).slice(0, 12).map((r) => ({ id: r.id, title: r.title, href: r.href, type: r.type, snippet: r.snippet }));
}
