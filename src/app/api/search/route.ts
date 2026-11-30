import { search } from "@/lib/search";
import { json } from "@/lib/api";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 120) ?? "";
  if (!q.trim()) return json({ hits: [] });
  return json({ hits: await search(q) });
}
