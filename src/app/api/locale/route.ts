import { NextResponse } from "next/server";
import { z } from "zod";
import appConfig from "@config/app_config.json";
import { handleRouteError } from "@/lib/http";

const schema = z.object({
  locale: z.enum(["en", "hi", "gu", "te", "pa", "mr", "bn", "ta"]).optional(),
  readingProfile: z.enum(["standard", "elder-darshan"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);
    const res = NextResponse.json({ ok: true, ...parsed });
    if (parsed.locale) {
      res.cookies.set(appConfig.localeCookieName, parsed.locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
    }
    if (parsed.readingProfile) {
      res.cookies.set(appConfig.readingProfileCookieName, parsed.readingProfile, { path: "/", maxAge: 31536000, sameSite: "lax" });
    }
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
