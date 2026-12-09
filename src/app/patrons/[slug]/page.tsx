import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotFoundError } from "@/lib/errors";
import { formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getGivingAndSponsorshipData } from "@/modules/giving-needs/services/giving.service";
import { getPatronLegacyPage } from "@/modules/patrons-spotlight/services/patrons.service";
import { DonationCheckoutClient } from "@/components/features/DonationCheckoutClient";

export const dynamic = "force-dynamic";

export default async function PatronLegacySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale } = await getRequestLocaleAndProfile();

  let data;
  try {
    data = await getPatronLegacyPage(slug);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }
  const { patron, wishlistSets } = data;
  const { tiers, funds } = await getGivingAndSponsorshipData(locale);

  return (
    <div>
      {/* Tamrapatra Maroon Plaque Hero */}
      <section className="sst-bg-maroon py-12 border-b border-[var(--gold)]/40">
        <div className="ctr space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="bg-[var(--gold-b)] text-[var(--night)] px-3.5 py-1 text-xs font-semibold uppercase tracking-widest">
              {patron.tier_code.replace(/_/g, " ")} PATRON
            </span>
            <span className="font-mono text-xs bg-black/40 border border-[var(--gold)]/40 px-3 py-1 text-[var(--gold-p)]">
              Wall QR ID: {patron.qr_wall_code}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">{patron.display_title}</h1>
          {patron.honoree_dedication && (
            <p className="text-lg text-[var(--gold-p)] italic">“{patron.honoree_dedication}”</p>
          )}
          {patron.family_blessing_note && (
            <p className="text-base text-[var(--cream)]/90 max-w-3xl leading-relaxed">{patron.family_blessing_note}</p>
          )}

          <div className="flex flex-wrap gap-6 pt-2 text-sm text-[var(--gold-p)] border-t border-[var(--gold)]/20">
            <span>
              {patron.city_state} {patron.native_roots ? `· Native Roots: ${patron.native_roots}` : ""}
            </span>
            {patron.show_gotra && patron.gotra && <span>Gotra: {patron.gotra}</span>}
            <span>Direct Seva: {formatUsdFromCents(patron.lifetime_donated_cents)}</span>
            <span>P2P Inspired: {formatUsdFromCents(patron.p2p_referred_cents)}</span>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-8">
          {/* Pinned Urgent Needs Wish List */}
          {wishlistSets.length > 0 && (
            <div className="ppt-box-single">
              <div className="ppt-box-head-single">
                <h3>{patron.display_title}’s Pinned Temple Needs</h3>
                <Link href="/needs" className="text-xs uppercase tracking-widest text-[var(--gold-p)] font-semibold hover:underline">
                  Open Full Needs Board →
                </Link>
              </div>
              <table className="ppt-table-merged">
                <thead>
                  <tr>
                    <th>Need Item</th>
                    <th>Set Quantity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {wishlistSets.map((ws) => (
                    <tr key={ws.need_set_id}>
                      <td className="font-semibold text-[var(--crimson-d)]">{ws.need_name}</td>
                      <td>
                        Set {ws.set_number} · {ws.quantity_in_set} {ws.unit_name}{" "}
                        {ws.equivalent_amount_cents ? `(${formatUsdFromCents(ws.equivalent_amount_cents)})` : ""}
                      </td>
                      <td className="text-xs font-semibold uppercase tracking-wider text-[var(--saffron)]">
                        {ws.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <DonationCheckoutClient
            tiers={tiers}
            funds={funds}
            defaultAmountCents={10800}
            attributedPatronSlug={patron.slug}
          />
        </div>
      </section>
    </div>
  );
}
