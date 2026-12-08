import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { submitEventRsvp } from "@/modules/calendar-panchang/services/calendar.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { locale } = await getRequestLocaleAndProfile();
    const confirmation = await submitEventRsvp(body, locale);
    return NextResponse.json({ ok: true, confirmation }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
