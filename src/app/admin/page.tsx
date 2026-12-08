import React from "react";
import { getCurrentSessionUser } from "@/lib/auth";
import { getAdminWorkspaceData } from "@/modules/admin-ops/services/admin.service";
import { AdminSevakConsoleClient } from "@/components/features/AdminSevakConsoleClient";
import { StaffOrFamilyLoginForm } from "@/components/features/PortalLoginAndTithiClient";

export const dynamic = "force-dynamic";

const STAFF_ROLES = ["SEVAK_DESK", "PRIEST", "TREASURER", "BOARD_TRUSTEE", "SUPER_ADMIN"];

export default async function AdminStudioPage() {
  const user = await getCurrentSessionUser();
  const isStaff = user?.roles.some((r) => STAFF_ROLES.includes(r));

  if (!user || !isStaff) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <StaffOrFamilyLoginForm heading="Sevak Desk, Priest & Trustee Console" />
        <p className="text-center text-xs text-[var(--text-muted)]">
          Authorized temple staff (`SEVAK_DESK`, `PRIEST`, `TREASURER`, `BOARD_TRUSTEE`, `SUPER_ADMIN`) only.
        </p>
      </div>
    );
  }

  const workspace = await getAdminWorkspaceData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <header className="space-y-1 border-b border-[var(--border-gold)] pb-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Unified Operational Control Room
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Sri Shakti Sevak Desk, Spotlight & Sankalp Studio
        </h1>
      </header>

      <AdminSevakConsoleClient
        staffName={user.fullName}
        roles={user.roles}
        pledges={workspace.pledges}
        candidates={workspace.candidates}
        sankalpSheet={workspace.sankalpSheet}
      />
    </div>
  );
}
