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
      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-5">
          <StaffOrFamilyLoginForm heading="Sevak Desk, Priest & Trustee Console" />
          <p className="text-center text-sm text-[var(--textm)]">
            Authorized temple staff (`SEVAK_DESK`, `PRIEST`, `TREASURER`, `BOARD_TRUSTEE`, `SUPER_ADMIN`) only.
          </p>
        </div>
      </section>
    );
  }

  const workspace = await getAdminWorkspaceData();

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Unified Operational Control Room</p>
            <h1 className="stitle">Sri Shakti Sevak Desk, Spotlight &amp; Sankalp Studio</h1>
            <div className="gbar" />
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr">
          <AdminSevakConsoleClient
            staffName={user.fullName}
            roles={user.roles}
            pledges={workspace.pledges}
            candidates={workspace.candidates}
            sankalpSheet={workspace.sankalpSheet}
          />
        </div>
      </section>
    </div>
  );
}
