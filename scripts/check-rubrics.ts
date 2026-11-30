/** Every checkpoint must pass its own ideal answer and fail a vague one. Run in CI: npm run rubrics:check */
import fs from "fs"; import matter from "gray-matter";
import { LessonFrontmatterSchema } from "../src/lib/content-types";
import { rubricEvaluate } from "../src/lib/evaluator";
let failed = 0;
for (const f of fs.readdirSync(__dirname + "/../content/lessons")) {
  const d = LessonFrontmatterSchema.parse(matter(fs.readFileSync(__dirname + "/../content/lessons/"+f,"utf8")).data);
  for (const c of d.checkpoints) {
    const good = rubricEvaluate(c, c.ideal), bad = rubricEvaluate(c, "I am not sure, it depends on the configuration.");
    if (!(good.passed && !bad.passed)) failed++;
    console.log(`${good.passed && !bad.passed ? "OK  " : "FAIL"} ${d.slug}/${c.id} ideal=${good.score} weak=${bad.score}${good.passed ? "" : " missing:"+good.missing.join("|")}`);
  }
}
if (failed) { console.error(`${failed} checkpoint rubric(s) failed`); process.exit(1); }
