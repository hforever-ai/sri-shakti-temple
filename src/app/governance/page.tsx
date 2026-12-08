import React from "react";
import { ShieldCheck } from "lucide-react";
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          501(c)(3) Non-Profit Religious Organization · Federal EIN {identity.ein}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-[var(--crimson)]" />
          <span>Trustees, Governance & Financial Transparency</span>
        </h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card-sacred p-5 space-y-2">
          <h2 className="font-display text-lg font-bold text-[var(--crimson-dk)]">IRS Pub. 1771 Cash Receipts</h2>
          <p className="text-sm text-[var(--text-muted)]">
            {irs?.disclosure_cash ?? "Tax-deductible contribution with no goods or services provided."}
          </p>
        </div>
        <div className="card-sacred p-5 space-y-2">
          <h2 className="font-display text-lg font-bold text-[var(--crimson-dk)]">IRS Pub. 526 In-Kind Goods</h2>
          <p className="text-sm text-[var(--text-muted)]">
            {irs?.disclosure_in_kind ?? "In-kind Bucket-2 drops record itemized quantity without cash valuation."}
          </p>
        </div>
        <div className="card-sacred p-5 space-y-2">
          <h2 className="font-display text-lg font-bold text-[var(--crimson-dk)]">Dual-Custody Cash Controls</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Every cash hundi ledger entry is database-constrained to require two distinct verified trustees (`cash_counted_by_user_1` ≠ `cash_counted_by_user_2`).
          </p>
        </div>
      </div>

      <section className="card-sacred p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold">Live Designated Fund Balances (PostgreSQL Ledger)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {funds.map((f) => (
            <div key={f.id} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-4">
              <div className="flex justify-between font-bold">
                <span>{f.name}</span>
                <span className="text-[var(--crimson-dk)]">{formatUsdFromCents(f.raised_cents)}</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-sacred p-6 space-y-3">
        <h2 className="font-display text-2xl font-bold">Board of Trustees</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          {leadership.board.map((b) => (
            <li key={b.name} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] px-4 py-3">
              <strong>{b.name}</strong> — {b.role}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
