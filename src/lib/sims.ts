/**
 * Pure simulation logic shared by the Admin Playground (client) and the grading API (server).
 * These are SIMULATIONS for learning — simplified stand-ins for platform behavior.
 */

/* ======================= Identity resolution simulator ======================= */
export interface SourceRecord {
  id: string; source: string; first: string; last: string;
  email?: string; phone?: string; cc: string; loyalty?: string; person: string; // person = ground truth
}

export const IR_RECORDS: SourceRecord[] = [
  { id: "web-1", source: "Web", first: "Priya", last: "Sharma", email: "priya.sharma@example.com", cc: "91", person: "Priya Sharma" },
  { id: "oms-1", source: "OMS", first: "Priya", last: "Sharma", email: "priya.sharma@example.com", phone: "+91 98450 12345", cc: "91", person: "Priya Sharma" },
  { id: "crm-1", source: "CRM", first: "Priya", last: "Sharma", email: "Priya.Sharma@Example.com", phone: "098450 12345", cc: "91", loyalty: "NW-77810", person: "Priya Sharma" },
  { id: "mkt-1", source: "Marketing", first: "Pria", last: "Sharma", email: "priya.sharma@example.com", cc: "91", person: "Priya Sharma" },
  { id: "app-1", source: "App", first: "Priya", last: "S.", phone: "+919845012345", cc: "91", loyalty: "NW-77810", person: "Priya Sharma" },
  { id: "web-2", source: "Web", first: "Rahul", last: "Mehta", email: "rahul.mehta@example.com", phone: "022 2654 0011", cc: "91", person: "Rahul Mehta" },
  { id: "crm-2", source: "CRM", first: "Rahul", last: "Mehta", email: "rahul.mehta@example.com", phone: "+91 22 2654 0011", cc: "91", person: "Rahul Mehta" },
  { id: "app-3", source: "App", first: "Anita", last: "Mehta", phone: "+912226540011", cc: "91", loyalty: "NW-80211", person: "Anita Mehta" },
  { id: "web-4", source: "Web", first: "Daniel", last: "Okafor", email: "D.Okafor@example.com", phone: "+44 7700 900123", cc: "44", person: "Daniel Okafor" },
  { id: "oms-4", source: "OMS", first: "Daniel", last: "Okafor", email: "d.okafor@example.com", phone: "+447700900123", cc: "44", person: "Daniel Okafor" },
  { id: "crm-4", source: "CRM", first: "Daniel", last: "Okafor", email: "d.okafor@example.com", phone: "07700 900123", cc: "44", person: "Daniel Okafor" },
  { id: "mkt-4", source: "Marketing", first: "Daniel", last: "Okafor", email: "d.okafor@example.com", cc: "44", person: "Daniel Okafor" },
  { id: "web-5", source: "Web", first: "John", last: "Smith", email: "john.smith1@example.com", cc: "1", person: "John Smith (Austin)" },
  { id: "crm-5", source: "CRM", first: "John", last: "Smith", email: "jsmith@contoso.example", phone: "+1 512 555 0199", cc: "1", person: "John Smith (Seattle)" },
  { id: "web-6", source: "Web", first: "Lucas", last: "Ferreira", email: "lucas.f@example.com", cc: "55", person: "Lucas Ferreira" },
];

export const IR_RULES = [
  { id: "email-norm", label: "Email — exact normalized", good: true },
  { id: "email-exact", label: "Email — exact (case-sensitive, not normalized)", good: false },
  { id: "phone-only", label: "Phone — exact normalized (alone)", good: false },
  { id: "phone-name", label: "Phone (normalized) AND first name (fuzzy) AND last name (exact)", good: true },
  { id: "loyalty", label: "Party identification — loyalty number (exact)", good: true },
  { id: "name-only", label: "First name AND last name (exact)", good: false },
] as const;
export type IrRuleId = (typeof IR_RULES)[number]["id"];

export function normEmail(e?: string) {
  return e ? e.trim().toLowerCase() : undefined;
}
export function normPhone(p: string | undefined, cc: string) {
  if (!p) return undefined;
  const trimmed = p.trim();
  let d = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return "+" + d;
  if (d.startsWith("00")) return "+" + d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  return "+" + cc + d;
}
function lev(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
export function fuzzyName(a: string, b: string) {
  const x = a.toLowerCase(), y = b.toLowerCase();
  return x === y || (Math.min(x.length, y.length) >= 4 && lev(x, y) <= 1);
}

function ruleMatches(rule: IrRuleId, a: SourceRecord, b: SourceRecord): boolean {
  switch (rule) {
    case "email-norm": return !!a.email && normEmail(a.email) === normEmail(b.email);
    case "email-exact": return !!a.email && a.email === b.email;
    case "phone-only": return !!a.phone && normPhone(a.phone, a.cc) === normPhone(b.phone, b.cc);
    case "phone-name": return !!a.phone && normPhone(a.phone, a.cc) === normPhone(b.phone, b.cc) && fuzzyName(a.first, b.first) && a.last.toLowerCase() === b.last.toLowerCase();
    case "loyalty": return !!a.loyalty && a.loyalty === b.loyalty;
    case "name-only": return a.first.toLowerCase() === b.first.toLowerCase() && a.last.toLowerCase() === b.last.toLowerCase();
  }
}

export function simulateIdentity(rules: IrRuleId[]) {
  const parent = new Map(IR_RECORDS.map((r) => [r.id, r.id]));
  const find = (x: string): string => (parent.get(x) === x ? x : find(parent.get(x)!));
  const reasons: { a: string; b: string; rule: string }[] = [];
  for (let i = 0; i < IR_RECORDS.length; i++)
    for (let j = i + 1; j < IR_RECORDS.length; j++) {
      const a = IR_RECORDS[i], b = IR_RECORDS[j];
      const hit = rules.find((r) => ruleMatches(r, a, b));
      if (hit) {
        reasons.push({ a: a.id, b: b.id, rule: hit });
        parent.set(find(a.id), find(b.id));
      }
    }
  const clusters = new Map<string, SourceRecord[]>();
  for (const r of IR_RECORDS) {
    const root = find(r.id);
    clusters.set(root, [...(clusters.get(root) ?? []), r]);
  }
  const profiles = [...clusters.values()].map((recs) => {
    const persons = [...new Set(recs.map((r) => r.person))];
    return { records: recs, persons, overMerged: persons.length > 1 };
  });
  const truth = new Set(IR_RECORDS.map((r) => r.person)).size;
  const underMerged = [...new Set(IR_RECORDS.map((r) => r.person))].filter(
    (p) => profiles.filter((pr) => pr.persons.includes(p)).length > 1,
  );
  const overMerged = profiles.filter((p) => p.overMerged).length;
  const consolidation = Math.round((1 - profiles.length / IR_RECORDS.length) * 100);
  const perfect = overMerged === 0 && underMerged.length === 0;
  const score = Math.max(0, 100 - overMerged * 30 - underMerged.length * 15);
  return { profiles, consolidation, truthProfiles: truth, overMerged, underMerged, perfect, score, reasons };
}

/* ======================= Subagent routing simulator ======================= */
export const ROUTING_UTTERANCES = [
  { text: "Where is my order SO-10045?", expected: "order" },
  { text: "My parcel is late, when will it arrive?", expected: "order" },
  { text: "Has my package shipped yet?", expected: "order" },
  { text: "Can I track my delivery?", expected: "order" },
  { text: "I want to return the jacket I bought", expected: "returns" },
  { text: "How do I get a refund?", expected: "returns" },
  { text: "Can I exchange my shoes for a bigger size?", expected: "returns" },
  { text: "The return label never arrived", expected: "returns" },
  { text: "Which shoes are best for trail running?", expected: "product" },
  { text: "Do you have the Stormshell jacket in medium?", expected: "product" },
  { text: "Recommend socks for marathon training", expected: "product" },
  { text: "Is the waterproof running shoe in stock?", expected: "product" },
] as const;

const STOP = new Set("a an the i my me you your is are do does can to for of in on and or it this that with be was were will when how what which where who have has get want about from at by as".split(" "));
export function tokens(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w))
    .map((w) => w.replace(/(ing|ed|es|s)$/, "")).filter((w) => w.length > 1);
}

export interface SubagentDraft { order: string; returns: string; product: string; orderInstructions: string; returnsInstructions: string }

export function simulateRouting(d: SubagentDraft) {
  const descs = { order: new Set(tokens(d.order)), returns: new Set(tokens(d.returns)), product: new Set(tokens(d.product)) };
  const results = ROUTING_UTTERANCES.map((u) => {
    const t = tokens(u.text);
    const scores = (Object.keys(descs) as (keyof typeof descs)[]).map((k) => ({ k, s: t.filter((w) => descs[k].has(w)).length }));
    scores.sort((a, b) => b.s - a.s);
    const routed = scores[0].s === 0 || (scores[1] && scores[1].s === scores[0].s) ? "unclear" : scores[0].k;
    return { ...u, routed, correct: routed === u.expected, scores };
  });
  const checks = [
    { label: "Order Status: verify the customer before sharing order details", ok: /verif|authenticat|identity|confirm (their|the customer)/i.test(d.orderInstructions) },
    { label: "Order Status: escalate / hand off to a human when needed", ok: /escalat|human|hand ?off|transfer|live agent/i.test(d.orderInstructions) },
    { label: "Returns: answer policy only from the knowledge/policy source", ok: /polic|knowledge|article|retriev/i.test(d.returnsInstructions) },
    { label: "Returns: never promise refunds outside the action/policy", ok: /(never|do not|don't|must not).{0,40}(promise|guarantee|approve)/i.test(d.returnsInstructions) },
    { label: "Returns: create a case for return requests", ok: /case/i.test(d.returnsInstructions) },
  ];
  const routedOk = results.filter((r) => r.correct).length;
  const score = Math.round((routedOk / results.length) * 70 + (checks.filter((c) => c.ok).length / checks.length) * 30);
  const passed = routedOk >= 10 && checks.every((c) => c.ok);
  return { results, checks, routedOk, score, passed };
}

/* ======================= JSON payload validator ======================= */
export interface JsonSchemaLite {
  required: string[];
  properties: Record<string, { type: "string" | "number"; pattern?: string; enum?: string[] }>;
}
export function validatePayload(text: string, schema: JsonSchemaLite) {
  const issues: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return { ok: false, issues: [`Invalid JSON: ${(e as Error).message}`], score: 0 };
  }
  const obj = parsed as Record<string, unknown>;
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.data)) {
    issues.push("Payload must be an object with a top-level \"data\" array of records.");
    return { ok: false, issues, score: 10 };
  }
  if (!obj.data.length) issues.push("\"data\" must contain at least one record.");
  obj.data.forEach((rec: Record<string, unknown>, i: number) => {
    for (const f of schema.required) if (rec[f] === undefined || rec[f] === null || rec[f] === "") issues.push(`data[${i}].${f} is required.`);
    for (const [k, v] of Object.entries(rec)) {
      const p = schema.properties[k];
      if (!p) { issues.push(`data[${i}].${k} is not defined in the schema.`); continue; }
      if (p.type === "number" && typeof v !== "number") issues.push(`data[${i}].${k} must be a number (got ${typeof v}).`);
      if (p.type === "string" && typeof v !== "string") issues.push(`data[${i}].${k} must be a string (got ${typeof v}).`);
      if (typeof v === "string" && p.pattern && !new RegExp(p.pattern).test(v)) issues.push(`data[${i}].${k} "${v}" doesn't match the expected format.`);
      if (typeof v === "string" && p.enum && !p.enum.includes(v)) issues.push(`data[${i}].${k} must be one of ${p.enum.join(", ")}.`);
    }
  });
  const score = Math.max(0, 100 - issues.length * 15);
  return { ok: issues.length === 0, issues, score: issues.length === 0 ? 100 : score };
}
