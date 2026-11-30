/** Compare two SQL result sets (shared by client display and server grading). */
export type ResultSet = { columns: string[]; values: unknown[][] };

const norm = (v: unknown) => (typeof v === "number" ? Math.round(v * 100) / 100 : v === null ? null : String(v));

export function compareResults(actual: ResultSet | null, expected: ResultSet, orderMatters: boolean) {
  const issues: string[] = [];
  if (!actual) return { equal: false, issues: ["Your query returned no result set."] };
  if (actual.columns.length !== expected.columns.length)
    issues.push(`Expected ${expected.columns.length} columns (${expected.columns.join(", ")}), got ${actual.columns.length} (${actual.columns.join(", ")}).`);
  const lowerA = actual.columns.map((c) => c.toLowerCase());
  const missingCols = expected.columns.filter((c) => !lowerA.includes(c.toLowerCase()));
  if (missingCols.length) issues.push(`Missing/renamed columns: ${missingCols.join(", ")} (use these aliases).`);
  if (actual.values.length !== expected.values.length) issues.push(`Expected ${expected.values.length} rows, got ${actual.values.length}.`);
  const ser = (rows: unknown[][]) => rows.map((r) => JSON.stringify(r.map(norm)));
  const a = ser(actual.values), e = ser(expected.values);
  const same = orderMatters ? a.join("|") === e.join("|") : [...a].sort().join("|") === [...e].sort().join("|");
  if (!same && !issues.length) {
    const sameSet = [...a].sort().join("|") === [...e].sort().join("|");
    issues.push(sameSet ? "Right rows, wrong order — check ORDER BY." : "Row values differ from the expected result — check filters, joins and aggregations.");
  }
  return { equal: same && !issues.length, issues };
}
