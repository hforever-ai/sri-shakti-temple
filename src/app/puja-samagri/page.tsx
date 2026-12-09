import React from "react";
import Link from "next/link";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getPujasAndSamagri } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function PujaSamagriPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { pujas, firstSamagri } = await getPujasAndSamagri(locale);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Temple Samagri Readiness</p>
            <h1 className="stitle">Puja Samagri Kits &amp; Preparation Guide</h1>
            <span className="stitle-h">पूजा सामग्री सूची एवं मंदिर भंडार</span>
            <div className="gbar" />
            <p className="sbody">
              Prepared kits can be picked up cleanly at the temple Sevak Desk before your scheduled puja or home Griha Pravesh.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="ppt-box-single">
            <div className="ppt-box-head-single saffron-head">
              <h3>Core Sanctum Kit Items</h3>
            </div>
            <table className="ppt-table-merged">
              <thead>
                <tr>
                  <th>Sacred Material</th>
                  <th>Quantity</th>
                  <th>Availability</th>
                </tr>
              </thead>
              <tbody>
                {firstSamagri.map((s) => (
                  <tr key={s.id}>
                    <td className="font-semibold text-[var(--crimson-d)]">{s.name}</td>
                    <td>{s.quantity_label}</td>
                    <td className="text-[var(--textm)]">
                      {s.in_puja_shop_kit ? "Included in Temple Ready Kit" : "Fresh produce / garland"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
              Checklists by Puja Service
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {pujas.map((p) => (
                <Link
                  key={p.id}
                  href={`/pujas/${p.slug}`}
                  className="sst-card sst-card-gold p-5 no-underline hover:border-[var(--crimson)]"
                >
                  <div className="font-display text-lg font-bold text-[var(--crimson-d)]">{p.name}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--crimson)] mt-2">
                    View Samagri &amp; Request →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
