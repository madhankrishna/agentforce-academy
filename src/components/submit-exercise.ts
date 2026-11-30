import { update, award } from "@/lib/local-progress";

/** Grades an exercise on the server (nothing stored there) and saves the result in this browser. */
export async function submitExercise(exerciseId: string, submission: string) {
  const r = await fetch("/api/exercise", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ exerciseId, submission }) });
  if (!r.ok) return { error: "failed" as const };
  const res = (await r.json()) as { score: number; passed: boolean; feedback: Record<string, unknown> };
  update((st) => {
    const prev = st.exercises[exerciseId];
    st.exercises[exerciseId] = { passed: res.passed || !!prev?.passed, score: Math.max(res.score, prev?.score ?? 0), at: new Date().toISOString() };
    if (res.passed && exerciseId.startsWith("apex-")) award(st, "code-reviewer");
    if (res.passed && exerciseId.startsWith("sql-")) award(st, "sql-analyst");
    return st;
  });
  return res;
}
