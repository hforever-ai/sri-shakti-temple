import React from "react";
import Link from "next/link";
import { Award, Calendar, Flame, HeartHandshake, MapPin, PackageCheck, Sparkles, Sun } from "lucide-react";
import { formatChicagoDate, formatChicagoTime, formatUsdFromCents } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { PanchangDayRecord, TempleEvent } from "@/modules/calendar-panchang/models/calendar.model";
import type { DarshanStatus, LeadershipBoardSetting, TempleIdentitySetting } from "@/modules/core-cms/models/core.model";
import type { TempleNeedWithSets } from "@/modules/giving-needs/models/giving.model";
import type { BusinessSevaPartner, SevaSpotlightItem } from "@/modules/patrons-spotlight/models/patrons.model";
import type { DailyDarshanPost, DeityShrine, MediaGalleryItem } from "@/modules/worship-pujas/models/worship.model";
import { TempleNeedsBoardClient } from "@/components/features/TempleNeedsBoardClient";

interface HomeProps {
  dict: Record<string, string>;
  identity: TempleIdentitySetting;
  leadership: LeadershipBoardSetting;
  darshanStatus: DarshanStatus;
  todayPanchang: PanchangDayRecord | null;
  events: TempleEvent[];
  urgentNeeds: TempleNeedWithSets[];
  spotlights: SevaSpotlightItem[];
  businessPartners: BusinessSevaPartner[];
  latestDarshan: DailyDarshanPost | null;
  featuredGallery: MediaGalleryItem[];
  deities: DeityShrine[];
}

export function HomePageView({
  dict,
  identity,
  leadership,
  darshanStatus,
  todayPanchang,
  events,
  urgentNeeds,
  spotlights,
  businessPartners,
  latestDarshan,
  featuredGallery,
  deities,
}: HomeProps) {
  const featuredTriad = deities.filter((d) => d.is_featured_triad);
  const grandOpening = events.find((e) => e.slug === "grand-opening-dec-19-2026") ?? events[0];

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* BAND 1: Above-the-Fold Hero Sanctuary + Today's Carrollton Panchang */}
      <section className="relative bg-gradient-to-br from-[var(--night)] via-[#3B0A0C] to-[var(--crimson-dk)] text-[var(--cream)] overflow-hidden border-b-4 border-[var(--gold-b)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gold-b)]/40 bg-black/30 px-3.5 py-1.5 text-xs font-semibold text-[var(--gold-pale)]">
              <Sparkles className="h-4 w-4 text-[var(--gold-b)]" />
              <span>{t(dict, "hero.announcement", "Carrollton Sanctuary Grand Opening · Dec 19, 2026")}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
              {t(dict, "brand.temple_name", identity.name)}{" "}
              <span className="block text-[var(--gold-b)] text-2xl sm:text-3xl mt-1">
                {t(dict, "brand.tagline", identity.tagline)}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[var(--cream)]/90 max-w-2xl leading-relaxed">
              North Texas’s welcoming home for Shakti worship, 14 sacred shrines, weekend Vedic Gurukul, and daily warm Annadanam at 1507 W Hebron Pkwy, Carrollton, TX.
            </p>

            {/* Primary Dual CTAs */}
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/needs"
                className="tap-target inline-flex items-center gap-2 rounded-full bg-[var(--gold-b)] text-[var(--night)] px-6 py-3 text-sm font-bold hover:bg-[var(--gold-pale)] transition shadow-md"
              >
                <PackageCheck className="h-4 w-4" />
                <span>{t(dict, "nav.needs", "Temple Needs (Buckets 1 & 2)")}</span>
              </Link>
              <Link
                href="/live"
                className="tap-target inline-flex items-center gap-2 rounded-full bg-[var(--crimson)] border border-[var(--gold-b)]/50 text-white px-6 py-3 text-sm font-bold hover:bg-red-700 transition"
              >
                <Flame className="h-4 w-4 text-[var(--gold-pale)]" />
                <span>{t(dict, "nav.live", "Watch Live Darshan & Light Diya")}</span>
              </Link>
              <Link
                href="/sponsorships"
                className="tap-target inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 text-white px-5 py-3 text-sm font-semibold hover:bg-white/20 transition"
              >
                <span>Reserve Sankalp Seva ($51+)</span>
              </Link>
            </div>

            {/* Today's Carrollton Panchang + Hours Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl bg-black/35 border border-[var(--gold-b)]/30 p-4 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--gold-b)]">
                  <Sun className="h-4 w-4" />
                  <span>Today’s Carrollton Panchang</span>
                </div>
                {todayPanchang ? (
                  <>
                    <div className="text-sm font-bold text-white">
                      {todayPanchang.lunar_month_purnimanta} {todayPanchang.paksha} {todayPanchang.tithi_name} · {todayPanchang.nakshatra_name}
                    </div>
                    <div className="text-xs text-[var(--cream)]/80">
                      Samvat {todayPanchang.vikram_samvat} · Sunrise {formatChicagoTime(todayPanchang.sunrise_at)} · Sunset {formatChicagoTime(todayPanchang.sunset_at)}
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-[var(--cream)]/90">Vikram Samvat 2083 · Daily Aarti 7:30 PM CT</div>
                )}
              </div>

              <div className="rounded-2xl bg-black/35 border border-[var(--gold-b)]/30 p-4 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--gold-b)]">
                  <MapPin className="h-4 w-4" />
                  <span>Darshan Hours & Location</span>
                </div>
                <div className="text-sm font-bold text-white">{darshanStatus.todayScheduleSummary} CT</div>
                <div className="text-xs text-[var(--cream)]/80">1507 W Hebron Pkwy, Carrollton · Evening Aarti {darshanStatus.eveningAartiTime}</div>
              </div>
            </div>
          </div>

          {/* Right Framed Presiding Triad */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            {featuredTriad.map((d, idx) => (
              <Link
                key={d.id}
                href={`/deities/${d.slug}`}
                className={`group rounded-2xl overflow-hidden border-2 border-[var(--gold-b)]/60 bg-black/40 flex flex-col ${
                  idx === 0 ? "col-span-3 sm:col-span-1 lg:scale-105 shadow-xl" : ""
                }`}
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={d.primary_image_url}
                    alt={d.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-2.5 text-center bg-black/60">
                  <div className="font-display text-xs sm:text-sm font-bold text-[var(--gold-pale)] truncate">
                    {d.name}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 2: Live Two-Bucket Temple Needs + Donor of the Month Spotlight Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-gold)] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
              Transparent Real-Time Fulfillment
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)] mt-1">
              Active Temple Needs (Buckets 1 & 2) & Seva Spotlight
            </h2>
          </div>
          <Link href="/needs" className="text-sm font-bold text-[var(--crimson)] hover:underline">
            View All 12 Temple Needs →
          </Link>
        </div>

        {/* Donor of the Month Co-Winners Bento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {spotlights.map((sp) => (
            <article
              key={sp.id}
              className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] to-[var(--cream-warm)] border-2 border-[var(--gold-b)] p-5 flex flex-col justify-between gap-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--crimson)] text-white px-3 py-1 text-xs font-bold">
                    <Award className="h-3.5 w-3.5" />
                    <span>
                      {sp.spotlight_category === "PATRON_PILLAR"
                        ? "Donor of the Month · Patron Pillar"
                        : "Community Seva Champion"}
                    </span>
                  </span>
                  <h3 className="font-display text-xl font-bold text-[var(--text)] mt-2">
                    {sp.display_name}
                  </h3>
                </div>
                {sp.patron_slug && (
                  <Link
                    href={`/patrons/${sp.patron_slug}`}
                    className="rounded-full border border-[var(--crimson)] px-3 py-1.5 text-xs font-bold text-[var(--crimson)] hover:bg-[var(--crimson)] hover:text-white transition shrink-0"
                  >
                    Legacy Page →
                  </Link>
                )}
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                {sp.metrics_snapshot_json.story ?? "Thank you for serving Sri Shakti Temple Carrollton."}
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-[var(--crimson-dk)]">
                {sp.metrics_snapshot_json.lifetime_usd !== undefined && (
                  <span>Lifetime Patronage: ${sp.metrics_snapshot_json.lifetime_usd.toLocaleString("en-US")}+</span>
                )}
                {sp.metrics_snapshot_json.volunteer_hours !== undefined && (
                  <span>Hands-on Seva: {sp.metrics_snapshot_json.volunteer_hours} Hours</span>
                )}
                {sp.metrics_snapshot_json.streak_months !== undefined && (
                  <span>Recurring Streak: {sp.metrics_snapshot_json.streak_months} Months</span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Urgent Needs Interactive Board */}
        <TempleNeedsBoardClient
          needs={urgentNeeds.slice(0, 4)}
          compact
          bucket1Heading={t(dict, "needs.bucket1_title", "Bucket 1 · Instant Money")}
          bucket2Heading={t(dict, "needs.bucket2_title", "Bucket 2 · Split Drop Goods")}
        />
      </section>

      {/* BAND 3: Sacred Sponsorships & IRS Pub. 598 Partners */}
      <section className="bg-[var(--cream-warm)]/60 border-y border-[var(--border-gold)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            <div className="lg:col-span-2 card-sacred p-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
                Daily & Festival Seva
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Sponsor Daily Chandi Path, Flower Shringar or Sunday Annadanam
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Your family’s names & Gotra are recited live in morning Sankalp by Pt. Suresh Acharya. Pick any auspicious date or subscribe to Shakti Deep ($1/day).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {[
                  { label: "Daily Chandi Path", amt: "$51/day" },
                  { label: "Flower Shringar", amt: "$101/day" },
                  { label: "Akhanda Jyoti", amt: "$151/mo" },
                  { label: "Sunday Annadanam", amt: "$501/wk" },
                ].map((s) => (
                  <Link
                    key={s.label}
                    href="/sponsorships"
                    className="rounded-xl border border-[var(--border-gold)] bg-[var(--cream)] p-3 hover:border-[var(--crimson)] transition text-center"
                  >
                    <div className="font-display text-lg font-bold text-[var(--crimson-dk)]">{s.amt}</div>
                    <div className="text-xs font-medium text-[var(--text)] mt-0.5">{s.label}</div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--gold-b)] shadow-sm p-6 bg-[var(--night)] text-[var(--cream)] flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--gold-b)]">
                  IRS Pub. 598 Partners
                </span>
                <h3 className="font-display text-xl font-bold text-white mt-1">
                  Community Business Seva Circle
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  {businessPartners.map((bp) => (
                    <li key={bp.id} className="rounded-lg bg-white/10 px-3 py-2">
                      <div className="font-bold text-[var(--gold-pale)]">{bp.business_name}</div>
                      <div className="text-[var(--cream)]/80">{bp.neutral_service_line} · {bp.city_state}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/patrons" className="text-xs font-bold text-[var(--gold-b)] hover:underline">
                Explore $1,000+ Patrons & Partners →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4: Daily Alankar & Temple Gallery Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
              Today’s Sanctum Shringar
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Daily Darshan & Festival Memory Gallery
            </h2>
            {latestDarshan && (
              <p className="text-sm text-[var(--text-muted)] mt-1">
                Latest Shringar: <strong>{latestDarshan.alankar_theme}</strong> · Yajman: {latestDarshan.yajman_name ?? "Temple Parivar"}
              </p>
            )}
          </div>
          <Link href="/gallery" className="text-sm font-bold text-[var(--crimson)] hover:underline">
            Open Full Gallery →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {featuredGallery.map((g) => (
            <Link
              key={g.id}
              href="/gallery"
              className="group rounded-xl overflow-hidden border border-[var(--border-gold)] bg-white flex flex-col"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={g.media_url}
                  alt={g.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-2 text-xs font-medium text-[var(--text)] line-clamp-2">{g.caption}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* BAND 5: 14 Sacred Shrines + Upcoming Major Utsav */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {grandOpening && (
          <div className="rounded-2xl bg-gradient-to-r from-[var(--crimson-dk)] to-[var(--purple-dk)] text-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold-b)]">
                <Calendar className="h-4 w-4" />
                <span>Next Major Utsav · {formatChicagoDate(grandOpening.starts_at)}</span>
              </div>
              <h3 className="font-display text-2xl font-bold">{grandOpening.title}</h3>
              <p className="text-sm text-white/85">{grandOpening.description}</p>
            </div>
            <Link
              href={`/events/${grandOpening.slug}`}
              className="tap-target rounded-full bg-[var(--gold-b)] text-[var(--night)] px-5 py-3 text-sm font-bold shrink-0"
            >
              Free Prasad RSVP & Sankalp →
            </Link>
          </div>
        )}

        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            All 14 Sacred Shrines at Carrollton Sanctum
          </h2>
          <Link href="/deities" className="text-sm font-bold text-[var(--crimson)] hover:underline">
            Explore Shrines & Mantras →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {deities.map((d) => (
            <Link
              key={d.id}
              href={`/deities/${d.slug}`}
              className="card-sacred overflow-hidden group hover:border-[var(--crimson)] transition"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={d.primary_image_url}
                  alt={d.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-2 text-center">
                <div className="text-xs font-bold text-[var(--text)] line-clamp-1">{d.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BAND 6: Head Priest Guidance & Quick Portal Bridges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 card-sacred p-6 flex flex-col sm:flex-row gap-5 items-center">
          <img
            src={leadership.head_priest.image}
            alt={leadership.head_priest.name}
            className="h-28 w-28 rounded-2xl object-cover border-2 border-[var(--gold-b)] shrink-0"
          />
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--crimson)]">
              {leadership.head_priest.role}
            </div>
            <h3 className="font-display text-2xl font-bold">{leadership.head_priest.name}</h3>
            <p className="text-sm text-[var(--text-muted)]">{leadership.head_priest.bio}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/pujas" className="rounded-full bg-[var(--crimson)] text-white px-4 py-2 text-xs font-bold">
                Book Temple or Home Puja
              </Link>
              <Link href="/puja-samagri" className="rounded-full border border-[var(--border-gold)] px-4 py-2 text-xs font-bold">
                Puja Samagri Checklists
              </Link>
            </div>
          </div>
        </div>

        <div className="card-sacred p-6 bg-[var(--cream-warm)]/60 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--crimson)]">
              Weekend Pathshala & Seva
            </div>
            <h3 className="font-display text-xl font-bold">Gurukul, Yoga & Hall Rentals</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Register for 8-language Gurukul classes, daily Hatha Yoga, Bal-Vikas, or reserve our Prayer Hall for your family samskara.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/programs" className="rounded-full bg-[var(--night)] text-[var(--gold-pale)] px-4 py-2 text-xs font-bold">
              Programs →
            </Link>
            <Link href="/facilities-rental" className="rounded-full border border-[var(--crimson)] text-[var(--crimson)] px-4 py-2 text-xs font-bold">
              Rent Hall →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
