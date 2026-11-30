/** Validates every lesson file and cross-reference. Run in CI: npm run content:check */
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import YAML from "yaml";
import { LessonFrontmatterSchema } from "../src/lib/content-types";

const root = path.join(__dirname, "..", "content");
const curriculum = YAML.parse(fs.readFileSync(path.join(root, "curriculum.yaml"), "utf8"));
const glossary = YAML.parse(fs.readFileSync(path.join(root, "glossary.yaml"), "utf8")) as { id: string; related: string[]; lessons: string[] }[];
const errors: string[] = [];
const allRefs = curriculum.modules.flatMap((m: { id: string; lessons: { slug: string; status: string }[] }) => m.lessons.map((l) => ({ ...l, module: m.id })));
const REQUIRED = ["Concept introduction", "Business scenario", "Architecture", "Technical explanation", "Step-by-step implementation", "Admin approach", "Developer approach", "Real-world example", "Common mistakes", "Best practices", "Hands-on lab", "Practical assessment"];

for (const ref of allRefs.filter((r: { status: string }) => r.status === "full")) {
  const file = path.join(root, "lessons", `${ref.slug}.md`);
  if (!fs.existsSync(file)) { errors.push(`${ref.slug}: marked full but file missing`); continue; }
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const r = LessonFrontmatterSchema.safeParse(data);
  if (!r.success) { errors.push(`${ref.slug}: ${r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")}`); continue; }
  if (r.data.module !== ref.module) errors.push(`${ref.slug}: module ${r.data.module} ≠ curriculum ${ref.module}`);
  const heads = [...content.matchAll(/^## +(.+)$/gm)].map((m) => m[1].trim());
  for (const h of REQUIRED) if (!heads.includes(h)) errors.push(`${ref.slug}: missing section "${h}"`);
  for (const g of r.data.related) if (!glossary.some((x) => x.id === g)) errors.push(`${ref.slug}: unknown glossary term ${g}`);
  if (r.data.quiz.length < 3) errors.push(`${ref.slug}: needs ≥3 assessment questions`);
  if (!r.data.checkpoints.length) errors.push(`${ref.slug}: needs ≥1 checkpoint`);
}
for (const p of curriculum.paths) for (const s of p.stages) for (const l of s.lessons) if (!allRefs.some((r: { slug: string }) => r.slug === l)) errors.push(`path ${p.id}: unknown lesson ${l}`);
for (const g of glossary) for (const l of g.lessons) if (!allRefs.some((r: { slug: string }) => r.slug === l)) errors.push(`glossary ${g.id}: unknown lesson ${l}`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`Content OK — ${allRefs.length} lessons mapped, ${allRefs.filter((r: { status: string }) => r.status === "full").length} full lessons validated, ${glossary.length} glossary terms.`);
