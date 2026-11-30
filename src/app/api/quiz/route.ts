import { z } from "zod";
import { handler, json } from "@/lib/api";
import { getQuizQuestions } from "@/lib/data";

// Stateless grading — answers stay server-side until submission; nothing is stored.
const Body = z.object({ quizKey: z.string().max(120), answers: z.array(z.union([z.number(), z.array(z.number())]).nullable()) });

export const POST = handler(async (req: Request) => {
  const b = Body.parse(await req.json());
  const qs = await getQuizQuestions(b.quizKey);
  if (!qs) return json({ error: "Quiz not found" }, 404);
  const results = qs.map((q, i) => {
    const given = b.answers[i];
    const expected = q.answer;
    const correct = Array.isArray(expected)
      ? Array.isArray(given) && given.length === expected.length && expected.every((x) => given.includes(x))
      : given === expected;
    return { correct, answer: expected, explanation: q.explanation };
  });
  const score = results.filter((r) => r.correct).length;
  return json({ score, total: qs.length, passed: score / qs.length >= 0.7, results });
});
