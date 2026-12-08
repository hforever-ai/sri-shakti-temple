import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { submitPujaBooking } from "@/modules/worship-pujas/services/worship.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { locale } = await getRequestLocaleAndProfile();
    const booking = await submitPujaBooking(body, locale);
    return NextResponse.json({ ok: true, booking }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
