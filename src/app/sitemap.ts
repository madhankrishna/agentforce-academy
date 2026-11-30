import type { MetadataRoute } from "next";
import { getCurriculum, allLessonRefs } from "@/lib/content";
import { getCerts, getProject } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const c = await getCurriculum();
  const statics = ["", "/paths", "/data-cloud", "/agentforce", "/integration", "/project", "/playground/developer", "/playground/admin", "/interview", "/certifications", "/glossary", "/resources"];
  return [
    ...statics.map((p) => ({ url: `${base}${p}` })),
    ...c.paths.map((p) => ({ url: `${base}/paths/${p.id}` })),
    ...c.modules.map((m) => ({ url: `${base}/modules/${m.id}` })),
    ...(await allLessonRefs()).filter((l) => l.status === "full").map((l) => ({ url: `${base}/lessons/${l.slug}` })),
    ...(await getCerts()).certifications.map((x) => ({ url: `${base}/certifications/${x.id}` })),
    ...(await getProject()).phases.map((x) => ({ url: `${base}/project/${x.id}` })),
  ];
}
