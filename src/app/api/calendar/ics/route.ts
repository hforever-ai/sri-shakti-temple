import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { generateTempleCalendarIcs } from "@/modules/calendar-panchang/services/calendar.service";

export async function GET() {
  try {
    const { locale } = await getRequestLocaleAndProfile();
    const ics = await generateTempleCalendarIcs(locale);
    return new NextResponse(ics, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="sri-shakti-temple-festivals.ics"',
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
