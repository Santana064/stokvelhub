import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError } from "@/server/access";

/** Wrap a route handler so thrown HttpError/ZodError become JSON responses. */
export function handle<T>(fn: () => Promise<T>) {
  return (async () => {
    try {
      const data = await fn();
      return NextResponse.json(data ?? { ok: true });
    } catch (err) {
      if (err instanceof HttpError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      if (err instanceof ZodError) {
        return NextResponse.json(
          { error: "Validation failed", issues: err.flatten().fieldErrors },
          { status: 422 },
        );
      }
      console.error(err);
      return NextResponse.json(
        { error: "Something went wrong" },
        { status: 500 },
      );
    }
  })();
}
