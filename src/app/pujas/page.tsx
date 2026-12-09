import React from "react";
import Link from "next/link";
import { formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getPujasAndSamagri } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function PujasCatalogPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { pujas } = await getPujasAndSamagri(locale);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Vedic Sanskaras &amp; Havans · Pt. Suresh Acharya (+1 940-344-1128)</p>
            <h1 className="stitle">Pujas, Havans &amp; Samskara Services</h1>
            <span className="stitle-h">पूजा, हवन एवं वैदिक संस्कार</span>
            <div className="gbar" />
            <p className="sbody">
              Schedule in-temple Havans, Griha Pravesh home visits across DFW, Vahana Car Pujas, or live video sankalps.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pujas.map((p) => (
              <Link
                key={p.id}
                href={`/pujas/${p.slug}`}
                className="sst-card p-6 flex flex-col justify-between gap-4 no-underline hover:border-[var(--crimson)]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider">
                    <span className="text-[var(--saffron)]">{p.service_category.replace(/_/g, " ")}</span>
                    <span className="text-[var(--crimson-d)] font-bold">
                      {formatUsdFromCents(p.suggested_dakshina_cents)}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">{p.name}</h2>
                  <p className="text-sm text-[var(--textm)] leading-relaxed">{p.description}</p>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider border-t border-[var(--sand)] pt-3">
                  <span className="text-[var(--textm)]">{p.duration_minutes} Mins</span>
                  <span className="text-[var(--crimson)]">Samagri &amp; Book →</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="puja-notes">
            <h3 className="font-display text-lg font-bold text-[var(--crimson-d)] mb-2">Important Guidance</h3>
            <ul className="space-y-1.5 text-sm text-[var(--textm)]">
              <li>Call Head Priest Pt. Suresh Acharya (+1 940-344-1128) for muhurtam confirmation prior to family invitations.</li>
              <li>Priest Dakshina is separate and offered voluntarily with devotion.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
