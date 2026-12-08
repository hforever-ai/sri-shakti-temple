import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http";
import { createBucket2Pledge, processDonationOrNeedPayment } from "@/modules/giving-needs/services/giving.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const confirmation = await createBucket2Pledge(body);
    return NextResponse.json({ ok: true, confirmation }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
