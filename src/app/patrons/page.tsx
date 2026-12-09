import React from "react";
import Link from "next/link";
import { formatUsdFromCents } from "@/lib/format";
import { getPatronsWallAndSpotlights } from "@/modules/patrons-spotlight/services/patrons.service";

export const dynamic = "force-dynamic";

export default async function PatronsDirectoryPage() {
  const { patrons, spotlights, businessPartners } = await getPatronsWallAndSpotlights();

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Tamrapatra Digital Honor Wall &amp; Monthly Spotlight</p>
            <h1 className="stitle">Founding Patrons ($1,000+) &amp; Seva Spotlights</h1>
            <span className="stitle-h">ताम्रपत्र सम्मान एवं मासिक सेवा पुरस्कार</span>
            <div className="gbar" />
            <p className="sbody">
              Every family contributing $1,000+ cumulative receives a permanent Dedicated Patron Legacy Page to honor elders, display an optional Gotra blessing, and rally friends toward open Temple Needs.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-12">
          {/* Spotlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {spotlights.map((sp) => (
              <article key={sp.id} className="voice-plaque space-y-3">
                <div className="text-xs font-semibold uppercase tracking-widest text-[var(--crimson)]">
                  {sp.spotlight_category.replace(/_/g, " ")}
                </div>
                <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">{sp.display_name}</h2>
                <p className="text-[15px] text-[var(--textm)] leading-relaxed">{sp.metrics_snapshot_json.story}</p>
                {sp.patron_slug && (
                  <Link href={`/patrons/${sp.patron_slug}`} className="off-cta">
                    Visit Legacy Tribute Page →
                  </Link>
                )}
              </article>
            ))}
          </div>

          {/* $1,000+ Tamrapatra Directory */}
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
              Published Patron Legacy Pages ($1,000+ Tier)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {patrons.map((p) => (
                <Link
                  key={p.id}
                  href={`/patrons/${p.slug}`}
                  className="sst-card sst-card-tri p-6 flex flex-col justify-between gap-4 no-underline hover:border-[var(--crimson)]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider">
                      <span className="text-[var(--purple)]">{p.tier_code.replace(/_/g, " ")}</span>
                      <span className="text-[var(--crimson-d)]">{formatUsdFromCents(p.lifetime_donated_cents)}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">{p.display_title}</h3>
                    {p.honoree_dedication && (
                      <p className="text-sm text-[var(--textm)] italic">“{p.honoree_dedication}”</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--crimson)] border-t border-[var(--sand)] pt-3">
                    <span>{p.city_state}</span>
                    <span>Open Page →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* IRS Pub. 598 Business Seva Partners */}
          <div className="ppt-box-single">
            <div className="ppt-box-head-single">
              <h3>IRS Pub. 598 Qualified Business Seva Partners</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="ppt-table-merged">
                <thead>
                  <tr>
                    <th>Tier</th>
                    <th>Business Partner</th>
                    <th>Seva Scope</th>
                    <th>City</th>
                  </tr>
                </thead>
                <tbody>
                  {businessPartners.map((bp) => (
                    <tr key={bp.id}>
                      <td className="text-xs font-semibold uppercase tracking-wider text-[var(--saffron)]">
                        {bp.tier_level}
                      </td>
                      <td className="font-semibold text-[var(--crimson-d)]">{bp.business_name}</td>
                      <td className="text-[var(--textm)]">{bp.neutral_service_line}</td>
                      <td className="text-[var(--textm)]">{bp.city_state}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dollar-day flex flex-wrap items-center justify-between gap-4">
            <div className="relative z-10 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--gold-b)]">
                Unlock Automatically at $1,000+ Cumulative
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Create Your Family’s Founding Tamrapatra Page
              </h3>
            </div>
            <Link href="/donate" className="relative z-10 dd-cta">
              Contribute to Unlock →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
