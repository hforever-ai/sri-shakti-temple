import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { AuthenticationError } from "@/lib/errors";
import { handleRouteError } from "@/lib/http";
import { addFamilyTithiReminder } from "@/modules/admin-ops/services/admin.service";

export async function POST(req: Request) {
  try {
    const user = await getCurrentSessionUser();
    if (!user?.familyId) {
      throw new AuthenticationError("Please sign in to save your family tithi.");
    }
    const body = await req.json();
    const created = await addFamilyTithiReminder({ ...body, familyId: user.familyId });
    return NextResponse.json({ ok: true, created }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
