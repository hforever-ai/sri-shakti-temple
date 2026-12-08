import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { publishAdminTicker } from "@/modules/admin-ops/services/admin.service";

export async function POST(req: Request) {
  try {
    await requireStaffRole(["PRIEST", "BOARD_TRUSTEE", "SUPER_ADMIN"]);
    const body = await req.json();
    const res = await publishAdminTicker(body);
    return NextResponse.json({ ok: true, id: res.id }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
