import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { processSevakCheckin } from "@/modules/admin-ops/services/admin.service";

export async function POST(req: Request) {
  try {
    const staff = await requireStaffRole(["SEVAK_DESK", "PRIEST", "TREASURER", "BOARD_TRUSTEE", "SUPER_ADMIN"]);
    const body = await req.json();
    const result = await processSevakCheckin(body, staff.id);
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    return handleRouteError(err);
  }
}
