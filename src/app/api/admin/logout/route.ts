import { NextResponse } from "next/server";
import appConfig from "@config/app_config.json";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(appConfig.sessionCookieName);
  return res;
}
