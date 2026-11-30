import "server-only";
import fs from "fs/promises";
import path from "path";
import initSqlJs, { type SqlJsStatic } from "sql.js";
import type { ResultSet } from "./sql-compare";

let SQL: Promise<SqlJsStatic> | null = null;
let seed: string | null = null;

export async function runSql(query: string): Promise<{ result: ResultSet | null; error?: string }> {
  SQL ??= initSqlJs({ locateFile: (f: string) => path.join(process.cwd(), "public", f) } as unknown as Parameters<typeof initSqlJs>[0]);
  seed ??= await fs.readFile(path.join(process.cwd(), "content/project/dataset.sql"), "utf8");
  const s = await SQL;
  const db = new s.Database();
  try {
    db.run(seed);
    if (!/^\s*(select|with)\b/i.test(query)) return { result: null, error: "Only SELECT/WITH queries are allowed in the lab." };
    const res = db.exec(query);
    const last = res[res.length - 1];
    return { result: last ? { columns: last.columns, values: last.values } : { columns: [], values: [] } };
  } catch (e) {
    return { result: null, error: (e as Error).message };
  } finally {
    db.close();
  }
}
