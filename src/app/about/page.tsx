import React from "react";
import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          First-Time Visitor Welcome · Carrollton, TX
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          About {identity.name} & Plan Your Visit
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-3xl">
          {identity.tagline} Established as a 501(c)(3) non-profit spiritual sanctuary in the heart of Carrollton serving all DFW families with warmth, dignity, and free daily darshan & prasad.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card-sacred p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--crimson)] uppercase">
            <MapPin className="h-4 w-4" /> Location & Free Parking
          </div>
          <h2 className="font-display text-xl font-bold">{identity.address}</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Convenient access from I-35E & President George Bush Turnpike. Ground-level senior & wheelchair access available.
          </p>
        </div>

        <div className="card-sacred p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--crimson)] uppercase">
            <Clock className="h-4 w-4" /> Daily Darshan Hours
          </div>
          <h2 className="font-display text-xl font-bold">{darshan.statusLabel}</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Mon–Fri: 9:00 AM – 12:00 PM & 5:30 PM – 8:30 PM CT. Sat–Sun: 9:00 AM – 1:00 PM & 5:00 PM – 9:00 PM CT. Daily Aarti at 9:30 AM & 7:30 PM.
          </p>
        </div>

        <div className="card-sacred p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--crimson)] uppercase">
            <Phone className="h-4 w-4" /> First-Visit Etiquette
          </div>
          <h2 className="font-display text-xl font-bold">Open to Everyone</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Modest attire is appreciated. Footwear racks are at the main entrance. Vegetarian prasad is always offered with love. Contact: {identity.phone}.
          </p>
        </div>
      </div>

      {/* Head Priest & Board */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold">Our Head Priest & Temple Board</h2>
        <div className="card-sacred p-6 flex flex-col sm:flex-row gap-5 items-center">
          <img
            src={leadership.head_priest.image}
            alt={leadership.head_priest.name}
            className="h-32 w-32 rounded-2xl object-cover border-2 border-[var(--gold-b)]"
          />
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase text-[var(--crimson)]">{leadership.head_priest.role}</div>
            <h3 className="font-display text-2xl font-bold">{leadership.head_priest.name}</h3>
            <p className="text-sm text-[var(--text-muted)]">{leadership.head_priest.bio}</p>
            <div className="text-xs font-semibold">
              {leadership.head_priest.phone} · {leadership.head_priest.email}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {leadership.board.map((m) => (
            <div key={m.name} className="card-sacred overflow-hidden text-center">
              <div className="aspect-square overflow-hidden">
                <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <div className="font-bold text-sm">{m.name}</div>
                <div className="text-xs text-[var(--crimson)] font-semibold">{m.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/governance" className="rounded-full bg-[var(--night)] text-[var(--gold-pale)] px-5 py-2.5 text-sm font-bold">
          501(c)(3) Financial Transparency & IRS Compliance →
        </Link>
        <Link href="/needs" className="rounded-full bg-[var(--crimson)] text-white px-5 py-2.5 text-sm font-bold">
          Explore How You Can Serve →
        </Link>
      </div>
    </div>
  );
}
