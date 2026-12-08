import { NextResponse } from "next/server";
import appConfig from "@config/app_config.json";
import { handleRouteError } from "@/lib/http";
import { authenticateUserWithPassword } from "@/modules/admin-ops/services/admin.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ua = req.headers.get("user-agent");
    const ip = req.headers.get("x-forwarded-for");
    const auth = await authenticateUserWithPassword(body, ua, ip);
    const res = NextResponse.json({ ok: true, fullName: auth.fullName });
    res.cookies.set(appConfig.sessionCookieName, auth.rawToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: auth.expiresAt,
    });
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
