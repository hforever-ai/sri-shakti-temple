import { NextResponse } from "next/server";
import { AppBaseError } from "@/lib/errors";
import { logger } from "@/lib/logger";

export function handleRouteError(err: unknown): NextResponse {
  if (err instanceof AppBaseError) {
    return NextResponse.json(
      { ok: false, error: err.code, message: err.message },
      { status: err.statusCode }
    );
  }
  const message = err instanceof Error ? err.message : "Internal server error";
  logger.error("unhandled_api_error", { message });
  return NextResponse.json(
    { ok: false, error: "INTERNAL_ERROR", message },
    { status: 500 }
  );
}
