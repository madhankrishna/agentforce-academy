import { z } from "zod";
import { handler, json } from "@/lib/api";
import { getLesson } from "@/lib/content";
import { evaluate } from "@/lib/evaluator";

// Stateless: the answer is graded and returned. Nothing is stored on the server.
const Body = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/), checkpointId: z.string().max(80), answer: z.string().trim().min(1).max(12000) });

export const POST = handler(async (req: Request) => {
  const b = Body.parse(await req.json());
  const lesson = await getLesson(b.slug);
  const cp = lesson?.checkpoints.find((c) => c.id === b.checkpointId);
  if (!lesson || !cp) return json({ error: "Checkpoint not found" }, 404);
  return json({ feedback: await evaluate(cp, b.answer) });
});
