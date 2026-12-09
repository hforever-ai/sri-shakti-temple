import React from "react";
import { formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { findSettingByKey } from "@/modules/core-cms/repositories/core.repository";
import { getLeadershipOverview } from "@/modules/core-cms/services/core.service";
import { getGivingAndSponsorshipData } from "@/modules/giving-needs/services/giving.service";

interface IrsComplianceSetting {
  tax_year: number;
  disclosure_cash: string;
  disclosure_in_kind: string;
  quids_note: string;
}

export const dynamic = "force-dynamic";

export default async function GovernancePage() {
  const { locale } = await getRequestLocaleAndProfile();
  const [{ identity, leadership }, irs, { funds }] = await Promise.all([
    getLeadershipOverview(),
    findSettingByKey<IrsComplianceSetting>("irs_compliance"),
    getGivingAndSponsorshipData(locale),
  ]);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">501(c)(3) Non-Profit Religious Organization · Federal EIN {identity.ein}</p>
            <h1 className="stitle">Trustees, Governance &amp; Financial Transparency</h1>
            <span className="stitle-h">न्यासी मंडल एवं वित्तीय पारदर्शिता</span>
            <div className="gbar" />
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="sst-card p-6 space-y-2">
              <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">IRS Pub. 1771 Cash Receipts</h2>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                {irs?.disclosure_cash ?? "Tax-deductible contribution with no goods or services provided."}
              </p>
            </div>
            <div className="sst-card sst-card-saffron p-6 space-y-2">
              <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">IRS Pub. 526 In-Kind Goods</h2>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                {irs?.disclosure_in_kind ?? "In-kind Bucket-2 drops record itemized quantity without cash valuation."}
              </p>
            </div>
            <div className="sst-card sst-card-gold p-6 space-y-2">
              <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">Dual-Custody Cash Controls</h2>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Every cash hundi ledger entry is database-constrained to require two distinct verified trustees (`cash_counted_by_user_1` ≠ `cash_counted_by_user_2`).
              </p>
            </div>
          </div>

          <div className="ppt-box-single">
            <div className="ppt-box-head-single">
              <h3>Live Designated Fund Balances (PostgreSQL Ledger)</h3>
            </div>
            <table className="ppt-table-merged">
              <thead>
                <tr>
                  <th>Designated Fund</th>
                  <th>Purpose</th>
                  <th className="text-right">Raised To Date</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((f) => (
                  <tr key={f.id}>
                    <td className="font-semibold text-[var(--crimson-d)]">{f.name}</td>
                    <td className="text-[var(--textm)]">{f.description}</td>
                    <td className="font-bold text-[var(--crimson-d)] text-right whitespace-nowrap">
                      {formatUsdFromCents(f.raised_cents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ppt-box-single">
            <div className="ppt-box-head-single saffron-head">
              <h3>Board of Trustees</h3>
            </div>
            <table className="ppt-table-merged">
              <thead>
                <tr>
                  <th>Trustee Name</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {leadership.board.map((b) => (
                  <tr key={b.name}>
                    <td className="font-semibold text-[var(--crimson-d)]">{b.name}</td>
                    <td className="text-[var(--textm)]">{b.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
