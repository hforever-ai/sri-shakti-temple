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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Seva & Yajman Sankalp
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Daily Sankalp Sponsorships & Shakti Deep ($1 / Day)
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-3xl">
          Dedicate a Chandi Path, Flower Shringar, Sunday Annadanam, or Akhanda Jyoti ghee seva for birthdays, anniversaries, or departed elders.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {recurringTiers.map((r) => (
          <div key={r.id} className="card-sacred p-5 bg-gradient-to-br from-white to-[var(--cream-warm)]">
            <div className="text-xs font-bold uppercase text-[var(--saffron)]">{r.billing_interval} LIFELINE</div>
            <div className="font-display text-2xl font-bold text-[var(--crimson-dk)] mt-1">
              {formatUsdFromCents(r.amount_cents)} / Day
            </div>
            <div className="text-sm font-semibold mt-1">{r.name}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DonationCheckoutClient
            tiers={ladderTiers}
            funds={funds}
            defaultAmountCents={5100}
            enableSevaDatePicker
          />
        </div>

        <aside className="card-sacred p-5 space-y-3 h-fit">
          <h2 className="font-display text-xl font-bold text-[var(--crimson-dk)]">
            Upcoming & Recent Yajman Families
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm">
            {bookings.map((b) => (
              <li key={b.id} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-3">
                <div className="font-bold text-[var(--text)]">{b.family_display_name}</div>
                <div className="text-xs text-[var(--crimson)] font-semibold">
                  {b.seva_type.replace(/_/g, " ")} · {formatChicagoDate(b.service_date)}
                </div>
                {b.sankalp_occasion && (
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{b.sankalp_occasion}</div>
                )}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
