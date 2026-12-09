import React from "react";
import Link from "next/link";
import { getCurrentSessionUser } from "@/lib/auth";
import { formatUsdFromCents } from "@/lib/format";
import { getDevoteePortalData } from "@/modules/admin-ops/services/admin.service";
import { StaffOrFamilyLoginForm } from "@/components/features/PortalLoginAndTithiClient";

export const dynamic = "force-dynamic";

export default async function DevoteePortalPage() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return (
      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-5">
          <StaffOrFamilyLoginForm heading="My Seva · Family Sankalp & Receipt Vault" />
          <p className="text-center text-sm text-[var(--textm)]">
            Sign in with your family account to view 501(c)(3) cash &amp; in-kind receipts, family Tithis, and active SST-ID pledges.
          </p>
        </div>
      </section>
    );
  }

  const portal = user.familyId ? await getDevoteePortalData(user.familyId) : null;

  return (
    <div>
      <section className="sst-bg-maroon py-10 border-b border-[var(--gold)]/40">
        <div className="ctr flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--gold-b)]">
              Devotee Parivar Portal
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              {portal?.familyDisplayName ?? user.fullName}
            </h1>
            {portal && (
              <p className="text-sm text-[var(--gold-p)] mt-1">
                Gotra: {portal.gotra ?? "Set in profile"} · Nakshatra: {portal.nakshatra ?? "Optional"} · Lifetime Giving:{" "}
                <strong>{formatUsdFromCents(portal.lifetimeDonatedCents)}</strong>
              </p>
            )}
          </div>
          {portal?.patronSlug && (
            <Link href={`/patrons/${portal.patronSlug}`} className="dd-cta">
              My $1,000+ Patron Page →
            </Link>
          )}
        </div>
      </section>

      {portal && (
        <section className="sst-section sst-bg-cream">
          <div className="ctr grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="ppt-box-single">
              <div className="ppt-box-head-single">
                <h3>501(c)(3) Cash &amp; In-Kind Receipts</h3>
              </div>
              <table className="ppt-table-merged">
                <thead>
                  <tr>
                    <th>Receipt #</th>
                    <th>Description</th>
                    <th className="text-right">Amount / Kind</th>
                  </tr>
                </thead>
                <tbody>
                  {portal.receipts.map((r) => (
                    <tr key={r.receipt_number}>
                      <td className="font-semibold text-[var(--crimson-d)]">{r.receipt_number}</td>
                      <td className="text-[var(--textm)]">
                        {r.in_kind_items_description ?? `Tax Year ${r.tax_year} · ${r.receipt_kind}`}
                      </td>
                      <td className="font-bold text-[#14532D] text-right whitespace-nowrap">
                        {r.gross_amount_cents !== null ? formatUsdFromCents(r.gross_amount_cents) : "In-Kind Ack"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ppt-box-single">
              <div className="ppt-box-head-single saffron-head">
                <h3>Saved Family Tithis &amp; SST-ID Pledges</h3>
              </div>
              <div className="divide-y divide-[var(--sand)] p-5 text-sm">
                {portal.tithis.map((t) => (
                  <div key={t.id} className="py-3 first:pt-0">
                    <div className="font-semibold text-[var(--crimson-d)]">
                      {t.honoree_name} ({t.occasion_type})
                    </div>
                    <div className="text-xs text-[var(--textm)]">
                      {t.hindu_month} {t.paksha} Tithi #{t.tithi_number} · Next:{" "}
                      {t.next_gregorian_date ?? "Calculated annually"}
                    </div>
                  </div>
                ))}
                {portal.pledges.map((pl) => (
                  <div key={pl.signup_id} className="py-3 flex justify-between items-center gap-2">
                    <span>
                      <strong className="text-[var(--crimson-d)]">{pl.signup_id}</strong> · {pl.need_name} (Set{" "}
                      {pl.set_number})
                    </span>
                    <span className="bg-[#FEF3C7] border border-[#FCD34D] text-[#78350F] px-2.5 py-0.5 text-xs font-semibold">
                      {pl.pledge_status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
