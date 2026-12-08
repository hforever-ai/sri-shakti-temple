import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, MapPin, Sparkles } from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-[var(--night)] via-[#3B0A0C] to-[var(--crimson-dk)] text-[var(--cream)] border-2 border-[var(--gold-b)] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-b)] text-[var(--night)] px-3.5 py-1 text-xs font-bold">
            <Award className="h-4 w-4" />
            <span>{patron.tier_code.replace(/_/g, " ")} PATRON</span>
          </span>
          <span className="text-xs font-mono bg-black/40 border border-[var(--gold-b)]/40 rounded-full px-3 py-1 text-[var(--gold-pale)]">
            Wall QR ID: {patron.qr_wall_code}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">{patron.display_title}</h1>
        {patron.honoree_dedication && (
          <p className="text-base sm:text-lg text-[var(--gold-pale)] italic">“{patron.honoree_dedication}”</p>
        )}
        {patron.family_blessing_note && (
          <p className="text-sm sm:text-base text-[var(--cream)]/90 max-w-3xl">{patron.family_blessing_note}</p>
        )}

        <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm text-[var(--gold-pale)]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" /> {patron.city_state} {patron.native_roots ? `· Native Roots: ${patron.native_roots}` : ""}
          </span>
          {patron.show_gotra && patron.gotra && <span>Gotra: {patron.gotra}</span>}
          <span>Direct Seva: {formatUsdFromCents(patron.lifetime_donated_cents)}</span>
          <span>P2P Inspired: {formatUsdFromCents(patron.p2p_referred_cents)}</span>
        </div>
      </div>

      {/* Pinned Urgent Needs Wish List */}
      {wishlistSets.length > 0 && (
        <section className="card-sacred p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2 text-[var(--crimson-dk)]">
              <Sparkles className="h-5 w-5 shrink-0" />
              <span>{patron.display_title}’s Pinned Temple Needs</span>
            </h2>
            <Link href="/needs" className="text-xs font-bold text-[var(--crimson)] hover:underline">
              Open Full Two-Bucket Needs Board →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {wishlistSets.map((ws) => (
              <div key={ws.need_set_id} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-4 space-y-1.5">
                <div className="text-xs font-bold uppercase text-[var(--saffron)]">
                  Set {ws.set_number} · {ws.status}
                </div>
                <div className="font-bold text-sm">{ws.need_name}</div>
                <div className="text-xs text-[var(--text-muted)]">
                  {ws.quantity_in_set} {ws.unit_name} {ws.equivalent_amount_cents ? `(${formatUsdFromCents(ws.equivalent_amount_cents)})` : ""}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Attribute a Gift in Honor of this Patron Family */}
      <DonationCheckoutClient
        tiers={tiers}
        funds={funds}
        defaultAmountCents={10800}
        attributedPatronSlug={patron.slug}
      />
    </div>
  );
}
