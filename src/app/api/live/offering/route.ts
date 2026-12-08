import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/http";
import { recordVirtualOffering } from "@/modules/worship-pujas/services/worship.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const res = await recordVirtualOffering(body);
    return NextResponse.json({ ok: true, id: res.id }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
