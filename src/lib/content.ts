import "server-only";
import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";
import YAML from "yaml";
import {
  LessonFrontmatterSchema, LESSON_SECTIONS,
  type Curriculum, type Lesson, type LessonSection,
} from "./content-types";

const CONTENT_DIR = path.join(process.cwd(), "content");
const TTL_MS = process.env.NODE_ENV === "production" ? 30_000 : 0;

/* ----------------------------- tiny TTL cache ----------------------------- */
const cache = new Map<string, { at: number; value: unknown }>();
async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}

export async function readYaml<T>(rel: string): Promise<T> {
  return cached(`yaml:${rel}`, async () => YAML.parse(await fs.readFile(path.join(CONTENT_DIR, rel), "utf8")) as T);
}

export async function readMarkdown(rel: string): Promise<{ data: Record<string, unknown>; content: string }> {
  return cached(`md:${rel}`, async () => {
    const raw = await fs.readFile(path.join(CONTENT_DIR, rel), "utf8");
    const { data, content } = matter(raw);
    return { data, content };
  });
}

/* ------------------------------- curriculum ------------------------------- */
export async function getCurriculum(): Promise<Curriculum> {
  return readYaml<Curriculum>("curriculum.yaml");
}

export async function getModule(id: string) {
  const c = await getCurriculum();
  return c.modules.find((m) => m.id === id) ?? null;
}

export async function findLessonRef(slug: string) {
  const c = await getCurriculum();
  for (const m of c.modules) {
    const l = m.lessons.find((x) => x.slug === slug);
    if (l) return { module: m, lesson: l };
  }
  return null;
}

export async function allLessonRefs() {
  const c = await getCurriculum();
  return c.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title, part: m.part })));
}

/* --------------------------------- lessons -------------------------------- */
const HEADING_TO_ID: Record<string, string> = Object.fromEntries(
  LESSON_SECTIONS.map((s) => [s.title.toLowerCase(), s.id]),
);
HEADING_TO_ID["architecture explanation"] = "architecture";
HEADING_TO_ID["implementation"] = "implementation";

export function splitSections(body: string): LessonSection[] {
  const parts = body.split(/^## +(.+)$/m);
  const out: LessonSection[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const title = parts[i].trim();
    const id = HEADING_TO_ID[title.toLowerCase()] ?? title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    out.push({ id, title, markdown: (parts[i + 1] ?? "").trim() });
  }
  return out;
}

export function parseLesson(raw: string, source: "file" = "file"): Lesson {
  const { data, content } = matter(raw);
  const fm = LessonFrontmatterSchema.parse(data);
  return { ...fm, sections: splitSections(content), source };
}

export async function getLesson(slug: string): Promise<Lesson | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  try {
    const raw = await cached(`lesson:${slug}`, () => fs.readFile(path.join(CONTENT_DIR, "lessons", `${slug}.md`), "utf8"));
    return parseLesson(raw, "file");
  } catch {
    return null;
  }
}

export async function getLessonFileSource(slug: string): Promise<string | null> {
  try {
    return await fs.readFile(path.join(CONTENT_DIR, "lessons", `${slug}.md`), "utf8");
  } catch {
    return null;
  }
}

/** Ordered list of all *full* lessons (curriculum order) — used for next/prev and progress %. */
export async function fullLessonSequence() {
  return (await allLessonRefs()).filter((l) => l.status === "full");
}
