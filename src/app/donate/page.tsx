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
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">501(c)(3) Tax-Deductible Contributions · EIN 93-4027594</p>
            <h1 className="stitle">Support Sri Shakti Temple · Founding Patrons &amp; Designated Funds</h1>
            <span className="stitle-h">मंदिर निर्माण एवं नित्य सेवा समर्पण</span>
            <div className="gbar" />
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {funds.map((f) => {
              const pct =
                f.target_amount_cents > 0 ? Math.min(100, Math.round((f.raised_cents / f.target_amount_cents) * 100)) : 0;
              return (
                <div key={f.id} className="sst-card sst-card-gold p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[var(--crimson-d)]">{f.name}</h3>
                    <p className="text-sm text-[var(--textm)] leading-relaxed">{f.description}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                      <span>{formatUsdFromCents(f.raised_cents)} raised</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-[#EFE3CE]">
                      <div className="h-full bg-[var(--crimson)]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <DonationCheckoutClient tiers={tiers} funds={funds} defaultAmountCents={25100} />
        </div>
      </section>
    </div>
  );
}
