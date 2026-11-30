import fs from "fs/promises";
import path from "path";
import { getProject } from "@/lib/data";

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const project = await getProject();
  const allowed = [...project.samples.map((s) => s.file), "dataset.sql"];
  if (!allowed.includes(file)) return new Response("Not found", { status: 404 });
  const p = file === "dataset.sql" ? path.join(process.cwd(), "content/project/dataset.sql") : path.join(process.cwd(), "content/project/samples", file);
  const body = await fs.readFile(p, "utf8");
  return new Response(body, {
    headers: { "content-type": file.endsWith(".csv") ? "text/csv; charset=utf-8" : "text/plain; charset=utf-8", "content-disposition": `attachment; filename="${file}"` },
  });
}
