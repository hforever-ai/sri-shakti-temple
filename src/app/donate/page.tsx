import React from "react";
import { formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getGivingAndSponsorshipData } from "@/modules/giving-needs/services/giving.service";
import { DonationCheckoutClient } from "@/components/features/DonationCheckoutClient";

export const dynamic = "force-dynamic";

export default async function DonatePage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { tiers, funds } = await getGivingAndSponsorshipData(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          501(c)(3) Tax-Deductible Contributions · EIN 93-4027594
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Support Sri Shakti Temple · Founding Patrons & Designated Funds
        </h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {funds.map((f) => {
          const pct = f.target_amount_cents > 0 ? Math.min(100, Math.round((f.raised_cents / f.target_amount_cents) * 100)) : 0;
          return (
            <div key={f.id} className="card-sacred p-4 flex flex-col justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--crimson-dk)]">{f.name}</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">{f.description}</p>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{formatUsdFromCents(f.raised_cents)} raised</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--cream-warm)] overflow-hidden">
                  <div className="h-full bg-[var(--crimson)]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <DonationCheckoutClient tiers={tiers} funds={funds} defaultAmountCents={25100} />
    </div>
  );
}
