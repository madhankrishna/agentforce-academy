/**
 * Lightweight static analyzer for Apex learning exercises.
 *
 * IMPORTANT: this is a teaching tool, not a compiler. It pattern-matches the
 * most common review findings (bulkification, security, error handling,
 * agent-action conventions). It cannot prove code compiles or runs — learners
 * are told to validate in a scratch org.
 */
export type Severity = "critical" | "major" | "minor";
export interface ApexFinding {
  id: string;
  label: string;
  category: "bulkification" | "security" | "error-handling" | "agent-action" | "testing" | "best-practice";
  severity: Severity;
  passed: boolean;
  message: string;
}

interface Rule {
  id: string;
  label: string;
  category: ApexFinding["category"];
  severity: Severity;
  applies?: (src: string) => boolean;
  check: (src: string, raw: string) => boolean; // true = passes; src is comment/string-stripped
  pass: string;
  fail: string;
}

/** Remove comments and string-literal contents so patterns don't match inside them. */
export function stripApex(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, " ")
    .replace(/'(?:\\.|[^'\\])*'/g, "''");
}

/** Return the source text of every for/while loop body. */
export function loopBodies(src: string): string[] {
  const bodies: string[] = [];
  const re = /\b(for|while)\s*\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    // skip SOQL-for header parens
    let i = m.index + m[0].length;
    let depth = 1;
    while (i < src.length && depth > 0) {
      if (src[i] === "(") depth++;
      else if (src[i] === ")") depth--;
      i++;
    }
    while (i < src.length && /\s/.test(src[i])) i++;
    if (src[i] !== "{") {
      // single-statement loop body
      const end = src.indexOf(";", i);
      bodies.push(src.slice(i, end === -1 ? undefined : end + 1));
      continue;
    }
    const start = i;
    depth = 0;
    for (; i < src.length; i++) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    bodies.push(src.slice(start, i + 1));
  }
  return bodies;
}

const SOQL = /\[\s*select\b|database\s*\.\s*query\s*\(|\[\s*find\b/i;
const DML = /\b(insert|update|upsert|delete|undelete|merge)\s+[a-z_]|database\s*\.\s*(insert|update|upsert|delete|undelete|merge)\s*\(/i;
const isTest = (s: string) => /@istest/i.test(s);
const hasCallout = (s: string) => /\bHttpRequest\b/i.test(s);
const hasSoql = (s: string) => SOQL.test(s);

export const RULES: Rule[] = [
  {
    id: "soql-in-loop", label: "No SOQL inside loops", category: "bulkification", severity: "critical",
    check: (s) => !loopBodies(s).some((b) => SOQL.test(b)),
    pass: "Queries run outside loops — the action stays within the 100-SOQL governor limit.",
    fail: "A query runs inside a loop. Collect IDs first, query once with IN :ids, then use a Map.",
  },
  {
    id: "dml-in-loop", label: "No DML inside loops", category: "bulkification", severity: "critical",
    check: (s) => !loopBodies(s).some((b) => DML.test(b)),
    pass: "DML is performed on collections outside loops.",
    fail: "DML runs inside a loop. Add records to a List and perform one DML statement after the loop.",
  },
  {
    id: "sharing", label: "Sharing declared explicitly", category: "security", severity: "major",
    applies: (s) => /\bclass\b/i.test(s) && !isTest(s),
    check: (s) => /\b(with|inherited)\s+sharing\b/i.test(s),
    pass: "Class declares with/inherited sharing, so record access respects the running user.",
    fail: "Declare `with sharing` (or `inherited sharing`). Agent actions must respect the running user's record access.",
  },
  {
    id: "user-mode", label: "CRUD/FLS enforced on queries", category: "security", severity: "major",
    applies: (s) => hasSoql(s) && !isTest(s),
    check: (s) => /with\s+user_mode|with\s+security_enforced|stripinaccessible|accesslevel\.user_mode/i.test(s),
    pass: "Queries enforce object and field permissions (WITH USER_MODE / stripInaccessible).",
    fail: "Add `WITH USER_MODE` to SOQL (or use Security.stripInaccessible) so the agent cannot read fields the user can't.",
  },
  {
    id: "invocable", label: "@InvocableMethod with label & description", category: "agent-action", severity: "critical",
    applies: (s) => !isTest(s),
    check: (s) => /@invocablemethod\s*\([^)]*label\s*=[^)]*description\s*=|@invocablemethod\s*\([^)]*description\s*=[^)]*label\s*=/i.test(s),
    pass: "The method is invocable and has a label and description the agent planner can read.",
    fail: "Annotate the entry point with @InvocableMethod(label='…' description='…'). The description is what the reasoning engine uses to decide when to call it.",
  },
  {
    id: "bulk-signature", label: "Bulk-safe invocable signature (List in, List out)", category: "agent-action", severity: "major",
    applies: (s) => /@invocablemethod/i.test(s),
    check: (s) => /@invocablemethod[^]*?static\s+list\s*<[^>]+>\s+\w+\s*\(\s*list\s*<[^>]+>/i.test(s),
    pass: "Signature accepts a List of requests and returns a List of results (one per request).",
    fail: "Invocable methods should take List<Request> and return List<Result> — one result per request, same order.",
  },
  {
    id: "invocable-vars", label: "@InvocableVariable descriptions on inputs/outputs", category: "agent-action", severity: "minor",
    applies: (s) => /@invocablemethod/i.test(s),
    check: (s) => /@invocablevariable\s*\([^)]*description\s*=/i.test(s),
    pass: "Inputs/outputs carry descriptions, so the agent knows what to pass and what comes back.",
    fail: "Add description= (and required= where appropriate) to each @InvocableVariable.",
  },
  {
    id: "error-handling", label: "Errors handled and returned gracefully", category: "error-handling", severity: "major",
    applies: (s) => !isTest(s),
    check: (s) => /\bcatch\s*\(/i.test(s),
    pass: "Exceptions are caught; the agent can explain the failure instead of the session erroring out.",
    fail: "Wrap the work in try/catch and return a user-safe message in the result (e.g. result.success=false; result.message=…).",
  },
  {
    id: "named-credential", label: "Callouts use Named Credentials", category: "security", severity: "critical",
    applies: hasCallout,
    check: (_s, raw) => /setendpoint\s*\(\s*'callout:/i.test(raw) && !/setendpoint\s*\(\s*'https?:/i.test(raw),
    pass: "Endpoint uses callout:NamedCredential — no secrets or hosts in code.",
    fail: "Use req.setEndpoint('callout:My_Named_Credential/path'). Never hard-code hosts, tokens or passwords.",
  },
  {
    id: "no-hardcoded-ids", label: "No hard-coded record IDs", category: "best-practice", severity: "minor",
    check: (_s, raw) => !/'(00[0-9a-zA-Z]|[a-zA-Z0-9]{2}[0-9])[a-zA-Z0-9]{12}([a-zA-Z0-9]{3})?'/.test(raw.replace(/\/\/.*$/gm, "")),
    pass: "No hard-coded 15/18-character IDs.",
    fail: "Hard-coded record IDs break between orgs. Query by DeveloperName or use custom metadata.",
  },
  {
    id: "query-limit", label: "Queries are bounded (LIMIT)", category: "best-practice", severity: "minor",
    applies: (s) => hasSoql(s) && !isTest(s),
    check: (s) => /\blimit\b/i.test(s),
    pass: "Queries are bounded — agent responses stay small and predictable.",
    fail: "Add LIMIT to queries that feed the agent; large results waste tokens and can hit heap limits.",
  },
  {
    id: "test-asserts", label: "Tests assert outcomes", category: "testing", severity: "major",
    applies: isTest,
    check: (s) => /\bassert\.\w+\s*\(|system\.assert/i.test(s),
    pass: "Tests assert on results, not just coverage.",
    fail: "Add Assert.areEqual / Assert.isTrue calls — coverage without assertions proves nothing.",
  },
  {
    id: "test-bulk", label: "Tests exercise bulk input", category: "testing", severity: "minor",
    applies: isTest,
    check: (s) => /for\s*\(\s*integer\s+\w+\s*=\s*0\s*;\s*\w+\s*<\s*(\d{2,})/i.test(s) || /200/.test(s),
    pass: "Tests include a bulk scenario.",
    fail: "Add a test that sends 200 requests in one call to prove bulk safety.",
  },
];

export function analyzeApex(source: string, only?: string[]): ApexFinding[] {
  const src = stripApex(source);
  return RULES.filter((r) => (!only || only.includes(r.id)) && (!r.applies || r.applies(src))).map((r) => {
    const passed = r.check(src, source);
    return { id: r.id, label: r.label, category: r.category, severity: r.severity, passed, message: passed ? r.pass : r.fail };
  });
}

export function scoreFindings(f: ApexFinding[]): number {
  if (!f.length) return 100;
  const weight = { critical: 3, major: 2, minor: 1 } as const;
  const total = f.reduce((s, x) => s + weight[x.severity], 0);
  const got = f.filter((x) => x.passed).reduce((s, x) => s + weight[x.severity], 0);
  return Math.round((got / total) * 100);
}
