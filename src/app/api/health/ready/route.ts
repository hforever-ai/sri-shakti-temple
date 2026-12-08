import { NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db";

export async function GET() {
  try {
    const dbOk = await pingDatabase();
    if (!dbOk) {
      return NextResponse.json({ status: "degraded", db: false }, { status: 503 });
    }
    return NextResponse.json({ status: "ready", db: true, ts: new Date().toISOString() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "DB connection error";
    return NextResponse.json({ status: "unhealthy", db: false, message }, { status: 503 });
  }
}
