import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { approveAdminSpotlight } from "@/modules/admin-ops/services/admin.service";

export async function POST(req: Request) {
  try {
    const staff = await requireStaffRole(["TREASURER", "BOARD_TRUSTEE", "SUPER_ADMIN"]);
    const body = await req.json();
    await approveAdminSpotlight(body, staff.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
