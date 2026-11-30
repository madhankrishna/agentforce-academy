import { z } from "zod";
import { handler, json } from "@/lib/api";
import { getPlayground } from "@/lib/data";
import { analyzeApex, scoreFindings } from "@/lib/apex-analyzer";
import { runSql } from "@/lib/sql-server";
import { compareResults } from "@/lib/sql-compare";
import { simulateIdentity, simulateRouting, validatePayload, IR_RULES, type IrRuleId } from "@/lib/sims";

const Body = z.object({ exerciseId: z.string().max(60), submission: z.string().max(40000) });

// Stateless grading — nothing is stored on the server.
export const POST = handler(async (req: Request) => {
  const { exerciseId, submission } = Body.parse(await req.json());
  const pg = await getPlayground();
  let kind = "";
  let score = 0;
  let passed = false;
  let feedback: unknown = {};

  const apex = pg.apex.find((x) => x.id === exerciseId);
  const sqlEx = pg.sql.find((x) => x.id === exerciseId);
  const jsonEx = pg.json.find((x) => x.id === exerciseId);
  const adm = pg.admin.find((x) => x.id === exerciseId);

  if (apex) {
    kind = "apex";
    const findings = analyzeApex(submission, apex.rules);
    score = scoreFindings(findings);
    passed = findings.every((f) => f.passed);
    feedback = { findings };
  } else if (sqlEx) {
    kind = "sql";
    const mine = await runSql(submission);
    const exp = await runSql(sqlEx.expected);
    if (mine.error) feedback = { issues: [mine.error] };
    else {
      const cmp = compareResults(mine.result, exp.result!, sqlEx.orderMatters);
      passed = cmp.equal;
      feedback = { issues: cmp.issues, expectedColumns: exp.result!.columns, expectedRowCount: exp.result!.values.length };
    }
    score = passed ? 100 : 0;
  } else if (jsonEx) {
    kind = "json";
    const v = validatePayload(submission, jsonEx.schema);
    passed = v.ok; score = v.score; feedback = { issues: v.issues };
  } else if (adm) {
    kind = `admin:${adm.kind}`;
    const sub = JSON.parse(submission || "null");
    if (adm.kind === "ordering") {
      const items = adm.items!;
      const correct = (sub as string[]).filter((x, i) => x === items[i]).length;
      score = Math.round((correct / items.length) * 100); passed = correct === items.length;
      feedback = { correctPositions: correct, total: items.length };
    } else if (adm.kind === "config") {
      const rows = adm.rows!;
      const results = rows.map((r, i) => {
        const s = (sub as { category: string; key: string; dmo: string }[])[i] ?? {};
        return { category: s.category === r.answer.category, key: s.key === r.answer.key, dmo: s.dmo === r.answer.dmo, answer: r.answer };
      });
      const ok = results.reduce((n, r) => n + +r.category + +r.key + +r.dmo, 0);
      score = Math.round((ok / (rows.length * 3)) * 100); passed = score === 100; feedback = { results };
    } else if (adm.kind === "permissions") {
      const opts = adm.options as { id: string; need: boolean; why?: string; label: string }[];
      const chosen = new Set(sub as string[]);
      const missing = opts.filter((o) => o.need && !chosen.has(o.id)).map((o) => o.label);
      const excess = opts.filter((o) => !o.need && chosen.has(o.id)).map((o) => `${o.label} — ${o.why}`);
      score = Math.max(0, 100 - missing.length * 15 - excess.length * 20); passed = !missing.length && !excess.length;
      feedback = { missing, excess };
    } else if (adm.kind === "identity") {
      const valid = new Set(IR_RULES.map((r) => r.id));
      const r = simulateIdentity((sub as string[]).filter((x): x is IrRuleId => valid.has(x as IrRuleId)));
      score = r.score; passed = r.perfect; feedback = { consolidation: r.consolidation, profiles: r.profiles.length, overMerged: r.overMerged, underMerged: r.underMerged };
    } else if (adm.kind === "subagents") {
      const r = simulateRouting(sub);
      score = r.score; passed = r.passed; feedback = { routedOk: r.routedOk, checks: r.checks };
    }
  } else {
    return json({ error: "Unknown exercise" }, 404);
  }

  return json({ score, passed, feedback });
});
