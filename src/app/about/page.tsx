import React from "react";
import Link from "next/link";
import { getRequestLocaleAndProfile, getUiDictionary } from "@/lib/i18n";
import { getDarshanStatusNow, getLeadershipOverview } from "@/modules/core-cms/services/core.service";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const dict = await getUiDictionary(locale);
  const [{ identity, leadership }, darshan] = await Promise.all([
    getLeadershipOverview(),
    getDarshanStatusNow(locale, dict),
  ]);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">First-Time Visitor Welcome · Carrollton, TX</p>
            <h1 className="stitle">About {identity.name} &amp; Plan Your Visit</h1>
            <span className="stitle-h">मंदिर परिचय एवं न्यासी मंडल</span>
            <div className="gbar" />
            <p className="sbody">
              {identity.tagline} Established as a 501(c)(3) non-profit spiritual sanctuary in the heart of Carrollton serving all DFW families with warmth, dignity, and free daily darshan &amp; prasad.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="sst-card p-6 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                Location &amp; Free Parking
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">{identity.address}</h2>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Convenient access from I-35E &amp; President George Bush Turnpike. Ground-level senior &amp; wheelchair access available.
              </p>
            </div>

            <div className="sst-card sst-card-saffron p-6 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                Daily Darshan Hours
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">{darshan.statusLabel}</h2>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Mon–Fri: 9:00 AM – 12:00 PM &amp; 5:30 PM – 8:30 PM CT. Sat–Sun: 9:00 AM – 1:00 PM &amp; 5:00 PM – 9:00 PM CT. Daily Aarti at 9:30 AM &amp; 7:30 PM.
              </p>
            </div>

            <div className="sst-card sst-card-gold p-6 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                First-Visit Etiquette
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">Open to Everyone</h2>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Modest attire is appreciated. Footwear racks are at the main entrance. Vegetarian prasad is always offered with love. Contact: {identity.phone}.
              </p>
            </div>
          </div>

          {/* Head Priest & Board */}
          <div className="space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--crimson-d)]">
              Our Head Priest &amp; Temple Board
            </h2>
            <div className="sst-card sst-card-tri p-7 flex flex-col sm:flex-row gap-6 items-center">
              <img
                src={leadership.head_priest.image}
                alt={leadership.head_priest.name}
                className="h-36 w-36 rounded-full object-cover object-top border-2 border-[var(--gold)] shrink-0"
              />
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  {leadership.head_priest.role}
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
                  {leadership.head_priest.name}
                </h3>
                <p className="text-sm sm:text-base text-[var(--textm)] leading-relaxed">{leadership.head_priest.bio}</p>
                <div className="text-xs font-semibold text-[var(--text)]">
                  {leadership.head_priest.phone} · {leadership.head_priest.email}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {leadership.board.map((m) => (
                <div key={m.name} className="sst-card sst-card-gold overflow-hidden text-center">
                  <div className="aspect-square overflow-hidden">
                    <img src={m.image} alt={m.name} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="p-4">
                    <div className="font-display text-base font-bold text-[var(--crimson-d)]">{m.name}</div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--textm)] mt-1">{m.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/governance" className="btn-o-dark">
              501(c)(3) Financial Transparency &amp; IRS Compliance →
            </Link>
            <Link href="/needs" className="btn-p">
              Explore How You Can Serve →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
