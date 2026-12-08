import React from "react";
import Link from "next/link";
import { Award, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { formatUsdFromCents } from "@/lib/format";
import { getPatronsWallAndSpotlights } from "@/modules/patrons-spotlight/services/patrons.service";

export const dynamic = "force-dynamic";

export default async function PatronsDirectoryPage() {
  const { patrons, spotlights, businessPartners } = await getPatronsWallAndSpotlights();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Tamrapatra Digital Honor Wall & Monthly Spotlight
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Founding Patrons ($1,000+) & Seva Spotlights
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-3xl">
          Every family contributing $1,000+ cumulative receives a permanent Dedicated Patron Legacy Page to honor elders, display an optional Gotra blessing, and rally friends toward open Temple Needs.
        </p>
      </header>

      {/* Spotlights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {spotlights.map((sp) => (
          <div key={sp.id} className="card-sacred p-5 border-2 border-[var(--gold-b)] bg-gradient-to-br from-white to-[var(--cream-warm)] space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--crimson)] text-white px-3 py-1 text-xs font-bold">
              <Award className="h-3.5 w-3.5" />
              <span>{sp.spotlight_category.replace(/_/g, " ")}</span>
            </div>
            <h2 className="font-display text-2xl font-bold">{sp.display_name}</h2>
            <p className="text-sm text-[var(--text-muted)]">{sp.metrics_snapshot_json.story}</p>
            {sp.patron_slug && (
              <Link href={`/patrons/${sp.patron_slug}`} className="inline-block text-xs font-bold text-[var(--crimson)] hover:underline">
                Visit Legacy Tribute Page →
              </Link>
            )}
          </div>
        ))}
      </section>

      {/* $1,000+ Tamrapatra Directory */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Published Patron Legacy Pages ($1,000+ Tier)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {patrons.map((p) => (
            <Link
              key={p.id}
              href={`/patrons/${p.slug}`}
              className="card-sacred p-5 hover:border-[var(--crimson)] transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--purple)] text-white px-2.5 py-0.5 text-xs font-bold">
                    {p.tier_code.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs font-bold text-[var(--crimson-dk)]">
                    {formatUsdFromCents(p.lifetime_donated_cents)}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[var(--text)]">{p.display_title}</h3>
                {p.honoree_dedication && (
                  <p className="text-xs text-[var(--text-muted)] italic">“{p.honoree_dedication}”</p>
                )}
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--crimson)] border-t border-[var(--border-gold)] pt-3">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {p.city_state}
                </span>
                <span>Open Page →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* IRS Pub. 598 Business Seva Partners */}
      <section className="card-sacred p-6 space-y-4">
        <div className="flex items-center gap-2 text-[var(--crimson-dk)]">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-display text-2xl font-bold">IRS Pub. 598 Qualified Business Seva Partners</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {businessPartners.map((bp) => (
            <div key={bp.id} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-4 space-y-1">
              <div className="text-xs font-bold text-[var(--saffron)]">{bp.tier_level} PARTNER</div>
              <div className="font-display text-lg font-bold">{bp.business_name}</div>
              <div className="text-xs text-[var(--text-muted)]">{bp.neutral_service_line}</div>
              <div className="text-xs font-medium text-[var(--text)]">{bp.city_state}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-2xl bg-[var(--night)] text-[var(--cream)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-[var(--gold-b)] flex items-center gap-1">
            <Sparkles className="h-4 w-4" /> Unlock Automatically at $1,000+
          </div>
          <h3 className="font-display text-xl font-bold">Create Your Family’s Founding Tamrapatra Page</h3>
        </div>
        <Link href="/donate" className="rounded-full bg-[var(--gold-b)] text-[var(--night)] px-5 py-2.5 text-sm font-bold">
          Contribute to Unlock →
        </Link>
      </div>
    </div>
  );
}
