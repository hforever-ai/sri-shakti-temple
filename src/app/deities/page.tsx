import React from "react";
import Link from "next/link";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getAllDeities } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function DeitiesDirectoryPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const deities = await getAllDeities(locale);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Sanatan Sanctum Architecture · Carrollton, TX</p>
            <h1 className="stitle">All 14 Sacred Shrines at Sri Shakti Temple</h1>
            <span className="stitle-h">गर्भगृह के १४ पावन देवी-देवता</span>
            <div className="gbar" />
            <p className="sbody">
              Every shrine with authentic Mool Mantra in Devanagari &amp; IAST, daily worship traditions, and festival schedule.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-deities">
        <div className="ctr">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {deities.map((d) => (
              <Link key={d.id} href={`/deities/${d.slug}`} className="dp-card text-left">
                <img src={d.primary_image_url} alt={d.name} className="dp-photo" />
                <div className="space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">{d.name}</h2>
                    <div className="font-devanagari text-base font-semibold text-[var(--saffron)]">
                      {d.mool_mantra_devanagari}
                    </div>
                    <p className="text-sm text-[var(--textm)] leading-relaxed">{d.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[var(--sand)] text-xs font-semibold uppercase tracking-wider text-[var(--crimson)]">
                    Darshan, Mantra &amp; Sponsorship →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
