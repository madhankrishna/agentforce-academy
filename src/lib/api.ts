import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Wrap a route handler: maps validation errors to proper HTTP responses. */
export function handler<T extends unknown[]>(fn: (...args: T) => Promise<Response>) {
  return async (...args: T) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof ZodError) return json({ error: "Invalid input", issues: e.issues }, 400);
      console.error(e);
      return json({ error: "Something went wrong" }, 500);
    }
  };
}
