import React from "react";
import { formatChicagoDate, formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getGivingAndSponsorshipData } from "@/modules/giving-needs/services/giving.service";
import { DonationCheckoutClient } from "@/components/features/DonationCheckoutClient";

export const dynamic = "force-dynamic";

export default async function SponsorshipsPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { tiers, funds, bookings } = await getGivingAndSponsorshipData(locale);

  const recurringTiers = tiers.filter((t) => t.tier_group === "RECURRING_LIFELINE");
  const ladderTiers = tiers.filter((t) => t.tier_group === "DAILY_SEVA_LADDER");

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Seva &amp; Yajman Sankalp</p>
            <h1 className="stitle">Daily Sankalp Sponsorships &amp; Dollar-a-Day Seva</h1>
            <span className="stitle-h">दैनिक संकल्प सेवा एवं यजमान सूची</span>
            <div className="gbar" />
            <p className="sbody">
              Dedicate a Chandi Path, Flower Shringar, Sunday Annadanam, or Akhanda Jyoti ghee seva for birthdays, anniversaries, or departed elders.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recurringTiers.map((r) => (
              <div key={r.id} className="sst-card sst-card-gold p-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  {r.billing_interval} LIFELINE
                </div>
                <div className="font-display text-3xl font-bold text-[var(--crimson-d)] mt-1">
                  {formatUsdFromCents(r.amount_cents)} / Day
                </div>
                <div className="text-base font-medium text-[var(--text)] mt-1">{r.name}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <DonationCheckoutClient
                tiers={ladderTiers}
                funds={funds}
                defaultAmountCents={5100}
                enableSevaDatePicker
              />
            </div>

            <aside className="lg:col-span-4 ppt-box-single">
              <div className="ppt-box-head-single">
                <h3>Recent Yajman Families</h3>
              </div>
              <ul className="divide-y divide-[var(--sand)] p-5 text-sm">
                {bookings.map((b) => (
                  <li key={b.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="font-semibold text-[var(--crimson-d)]">{b.family_display_name}</div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--saffron)] mt-0.5">
                      {b.seva_type.replace(/_/g, " ")} · {formatChicagoDate(b.service_date)}
                    </div>
                    {b.sankalp_occasion && (
                      <div className="text-xs text-[var(--textm)] mt-1">{b.sankalp_occasion}</div>
                    )}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
