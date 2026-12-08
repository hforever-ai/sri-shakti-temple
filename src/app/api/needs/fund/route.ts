import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http";
import { processDonationOrNeedPayment } from "@/modules/giving-needs/services/giving.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await processDonationOrNeedPayment({
      ...body,
      fundSlug: "temple-needs",
    });
    return NextResponse.json({ ok: true, result }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
