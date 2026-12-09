import React from "react";
import Link from "next/link";
import { formatChicagoDate, formatChicagoTime } from "@/lib/format";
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

const DEITY_HINDI_SHORT: Record<string, string> = {
  "maa-tripura-sundari": "त्रिपुर सुंदरी",
  "maa-durga-bhavani": "माँ दुर्गा",
  "maa-mahalakshmi": "माँ लक्ष्मी",
};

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
  const centerDeity = deities.find((d) => d.slug === "maa-tripura-sundari") ?? deities[0];
  const leftDeity = deities.find((d) => d.slug === "maa-durga-bhavani") ?? deities[1];
  const rightDeity = deities.find((d) => d.slug === "maa-mahalakshmi") ?? deities[2];
  const grandOpening = events.find((e) => e.slug === "grand-opening-dec-19-2026") ?? events[0];

  const taglineParts = identity.tagline.split("Belong.");

  return (
    <div>
      {/* BAND 1: Authentic srishaktitemple.org Hero Sanctuary (Shaktipeeth Yantra + Diya + Triad) */}
      <section id="hero">
        <div className="yantra-bg" aria-hidden="true">
          <svg viewBox="-160 -160 320 320" xmlns="http://www.w3.org/2000/svg">
            <g className="ya">
              <circle cx="0" cy="0" r="150" fill="none" stroke="#C8A010" strokeWidth=".5" opacity=".8" />
              <circle cx="0" cy="0" r="136" fill="none" stroke="#C8A010" strokeWidth=".3" />
              <g>
                {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-128"
                    rx="12"
                    ry="26"
                    fill="#C8A010"
                    opacity=".5"
                    transform={`rotate(${deg})`}
                  />
                ))}
              </g>
            </g>
            <g className="yb">
              <circle cx="0" cy="0" r="98" fill="none" stroke="#C8A010" strokeWidth=".7" opacity=".6" />
              <path
                d="M-58 66 C-58 78 -30 86 0 86 C30 86 58 78 58 66 C58 60 40 58 0 58 C-40 58 -58 60 -58 66 Z"
                fill="none"
                stroke="#C8A010"
                strokeWidth="1"
                opacity=".75"
              />
              <line x1="0" y1="58" x2="0" y2="-78" stroke="#C8A010" strokeWidth="2" opacity=".85" />
              <line x1="-16" y1="-14" x2="16" y2="-14" stroke="#C8A010" strokeWidth="1.4" opacity=".7" />
              <path d="M0 -78 C-4 -92 -3 -104 0 -116 C3 -104 4 -92 0 -78 Z" fill="#C8A010" opacity=".85" />
              <path d="M-16 -14 C-22 -34 -20 -58 -12 -76 C-16 -58 -14 -34 -8 -18 Z" fill="#C8A010" opacity=".7" />
              <path d="M16 -14 C22 -34 20 -58 12 -76 C16 -58 14 -34 8 -18 Z" fill="#C8A010" opacity=".7" />
              <text x="0" y="46" textAnchor="middle" fontSize="24" fill="#ECC030" opacity=".92">
                ॐ
              </text>
              <circle cx="0" cy="20" r="3.4" fill="#ECC030" opacity=".9" />
            </g>
          </svg>
        </div>

        <div className="hero-trio">
          <p className="shloka-top mb-3">
            या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता। नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥
          </p>

          {/* 3 Presiding Murtis — Full Unwrapped Names (Zero Truncation) */}
          <div className="deity-trio-grid">
            {leftDeity && (
              <Link href={`/deities/${leftDeity.slug}`} className="deity-col">
                <div className="deity-frame side">
                  <img className="deity-img" src={leftDeity.primary_image_url} alt={leftDeity.name} />
                </div>
                <p className="deity-label-e">{leftDeity.name}</p>
                <p className="deity-label">{DEITY_HINDI_SHORT[leftDeity.slug] ?? leftDeity.mool_mantra_devanagari}</p>
              </Link>
            )}

            {centerDeity && (
              <Link href={`/deities/${centerDeity.slug}`} className="deity-col">
                <div className="deity-frame center">
                  <img className="deity-img" src={centerDeity.primary_image_url} alt={centerDeity.name} />
                </div>
                <p className="deity-label-e">{centerDeity.name}</p>
                <p className="deity-label">
                  {DEITY_HINDI_SHORT[centerDeity.slug] ?? centerDeity.mool_mantra_devanagari}
                </p>
              </Link>
            )}

            {rightDeity && (
              <Link href={`/deities/${rightDeity.slug}`} className="deity-col">
                <div className="deity-frame side">
                  <img className="deity-img" src={rightDeity.primary_image_url} alt={rightDeity.name} />
                </div>
                <p className="deity-label-e">{rightDeity.name}</p>
                <p className="deity-label">
                  {DEITY_HINDI_SHORT[rightDeity.slug] ?? rightDeity.mool_mantra_devanagari}
                </p>
              </Link>
            )}
          </div>

          {/* Akhanda Jyoti Diya Flanked by Shakti Mantras */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-10 mt-2">
            <p className="jai">शक्तिः विश्वस्य बीजम्</p>

            <div className="jyoti-wrap" aria-hidden="true">
              <svg className="diya-svg" viewBox="0 0 260 190" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="dHalo" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="#FFC65A" stopOpacity=".50" />
                    <stop offset="30%" stopColor="#FF8C1E" stopOpacity=".24" />
                    <stop offset="62%" stopColor="#D4500A" stopOpacity=".08" />
                    <stop offset="100%" stopColor="#8A2000" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="dSide" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="#FFA733" stopOpacity=".30" />
                    <stop offset="45%" stopColor="#EE6A10" stopOpacity=".11" />
                    <stop offset="100%" stopColor="#A82C00" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="dPool" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="#FF9422" stopOpacity=".34" />
                    <stop offset="52%" stopColor="#D0500A" stopOpacity=".12" />
                    <stop offset="100%" stopColor="#7A1C00" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="dClay" x1="100%" y1="0%" x2="12%" y2="100%">
                    <stop offset="0%" stopColor="#E8894C" />
                    <stop offset="20%" stopColor="#C85E2C" />
                    <stop offset="50%" stopColor="#9E3E18" />
                    <stop offset="78%" stopColor="#6E250C" />
                    <stop offset="100%" stopColor="#421302" />
                  </linearGradient>
                  <linearGradient id="dSpout" x1="0%" y1="0%" x2="100%" y2="40%">
                    <stop offset="0%" stopColor="#C05A2A" />
                    <stop offset="55%" stopColor="#A0431A" />
                    <stop offset="100%" stopColor="#7A2C0C" />
                  </linearGradient>
                  <linearGradient id="dRim" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C87A44" stopOpacity=".45" />
                    <stop offset="45%" stopColor="#E29A56" stopOpacity=".6" />
                    <stop offset="100%" stopColor="#FFCE84" stopOpacity=".9" />
                  </linearGradient>
                  <radialGradient id="dOil" cx="62%" cy="34%">
                    <stop offset="0%" stopColor="#6E2C0A" />
                    <stop offset="48%" stopColor="#331002" />
                    <stop offset="100%" stopColor="#160500" />
                  </radialGradient>
                  <linearGradient id="flO" x1="50%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" stopColor="#E05408" stopOpacity=".5" />
                    <stop offset="34%" stopColor="#F58A18" stopOpacity=".78" />
                    <stop offset="70%" stopColor="#FFC847" stopOpacity=".46" />
                    <stop offset="100%" stopColor="#FFECB0" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="flM" x1="50%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" stopColor="#F8920E" />
                    <stop offset="42%" stopColor="#FFC93C" />
                    <stop offset="100%" stopColor="#FFF3BC" stopOpacity=".5" />
                  </linearGradient>
                  <linearGradient id="flC" x1="50%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" stopColor="#FFDC58" />
                    <stop offset="52%" stopColor="#FFF8D4" />
                    <stop offset="100%" stopColor="#FFFFFC" />
                  </linearGradient>
                </defs>
                <ellipse className="ray-l" cx="92" cy="120" rx="88" ry="30" fill="url(#dSide)" />
                <ellipse className="ray-r" cx="176" cy="118" rx="84" ry="30" fill="url(#dSide)" />
                <ellipse cx="130" cy="152" rx="96" ry="16" fill="url(#dPool)" />
                <ellipse className="fl-halo" cx="150" cy="88" rx="62" ry="64" fill="url(#dHalo)" />
                <path
                  d="M74 118 C74 140 98 150 122 150 C146 150 170 140 170 118 C152 127 92 127 74 118 Z"
                  fill="url(#dClay)"
                />
                <path d="M154 112 L182 106 C188 107 189 113 184 117 L158 122 Z" fill="url(#dSpout)" />
                <ellipse cx="122" cy="116" rx="49" ry="10" fill="url(#dOil)" />
                <ellipse cx="122" cy="116" rx="49" ry="10" fill="none" stroke="url(#dRim)" strokeWidth="2" />
                <path d="M174 110 C176 106 176 103 175 100" stroke="#2A0C02" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                <path className="fl-outer" d="M175 100 C158 84 165 62 175 45 C186 62 192 84 175 100 Z" fill="url(#flO)" />
                <path className="fl-mid" d="M175 99 C165 87 169 70 175 57 C182 70 185 87 175 99 Z" fill="url(#flM)" />
                <path className="fl-core" d="M175 98 C170 91 172 80 175 72 C179 80 181 91 175 98 Z" fill="url(#flC)" />
                <circle className="spark1" cx="172" cy="50" r="1.6" fill="#FFF4C0" />
                <circle className="spark2" cx="179" cy="55" r="1.2" fill="#FFE08A" />
                <circle className="spark3" cx="174" cy="46" r="1" fill="#FFF8D8" />
              </svg>
            </div>

            <p className="jai">श्री शक्तिबीजम्</p>
          </div>

          <h1 className="hero-tagline">
            {taglineParts[0]}
            <span>Belong.</span>
          </h1>
          <p className="hero-sub">
            A Home for Dharma in North Texas · {identity.address}
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/needs" className="btn-p">
              {t(dict, "nav.needs", "Temple Needs (Buckets 1 & 2)")}
            </Link>
            <Link href="/live" className="btn-o">
              {t(dict, "nav.live", "Live Darshan & E-Aarti")}
            </Link>
            <Link href="/sponsorships" className="btn-o">
              Daily Sankalp Seva
            </Link>
          </div>
        </div>
      </section>

      {/* TIMINGS & TODAY'S PANCHANG STRIP (1:1 srishaktitemple.org .timings-strip + Live DB) */}
      <div className="timings-strip">
        <div className="ts-inner">
          <div className="ts-item">
            <span className="ts-label">Darshan Hours Today</span>
            <span className="ts-time">{darshanStatus.todayScheduleSummary} CT</span>
          </div>
          <div className="ts-item">
            <span className="ts-label">Daily Evening Aarti</span>
            <span className="ts-time">{darshanStatus.eveningAartiTime} · Open 7 Days</span>
          </div>
          <div className="ts-item">
            <span className="ts-label">Today’s Carrollton Panchang</span>
            <span className="ts-time">
              {todayPanchang
                ? `${todayPanchang.lunar_month_purnimanta} ${todayPanchang.paksha} ${todayPanchang.tithi_name}`
                : "Vikram Samvat 2083"}
            </span>
          </div>
          <div className="ts-item">
            <span className="ts-label">Nakshatra &amp; Sunrise</span>
            <span className="ts-time">
              {todayPanchang
                ? `${todayPanchang.nakshatra_name} · ${formatChicagoTime(todayPanchang.sunrise_at)}`
                : "Carrollton, TX"}
            </span>
          </div>
        </div>
      </div>

      {/* BAND 2: Two-Bucket Temple Needs & Monthly Donor Spotlights */}
      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="sec-head">
              <p className="seyebrow">Transparent Real-Time Fulfillment</p>
              <h2 className="stitle">Active Temple Needs &amp; Monthly Seva Spotlight</h2>
              <span className="stitle-h">मंदिर आवश्यकताएँ एवं मासिक सेवा सम्मान</span>
              <div className="gbar" />
              <p className="sbody">
                Contribute instantly via Bucket 1 monetary equivalents or claim a small fractional Bucket 2 drop-off set
                (receive your SST-XXXX desk pass) so every family participates comfortably.
              </p>
            </div>
            <Link href="/needs" className="off-cta">
              View All 12 Temple Needs →
            </Link>
          </div>

          {/* Monthly Co-Winners in Human .voice-plaque Grammar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {spotlights.map((sp) => (
              <article key={sp.id} className="voice-plaque flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[var(--crimson)]">
                    {sp.spotlight_category === "PATRON_PILLAR"
                      ? "Donor of the Month · Patron Pillar"
                      : "Community Seva Champion"}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
                    {sp.display_name}
                  </h3>
                  <p className="text-[15px] text-[var(--textm)] leading-relaxed">
                    {sp.metrics_snapshot_json.story ?? "Thank you for serving Sri Shakti Temple Carrollton."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sand)] pt-3">
                  <div className="flex flex-wrap gap-4 text-xs font-semibold uppercase tracking-wider text-[var(--crimson-d)]">
                    {sp.metrics_snapshot_json.lifetime_usd !== undefined && (
                      <span>Patronage: ${sp.metrics_snapshot_json.lifetime_usd.toLocaleString("en-US")}+</span>
                    )}
                    {sp.metrics_snapshot_json.volunteer_hours !== undefined && (
                      <span>Seva Hours: {sp.metrics_snapshot_json.volunteer_hours} Hrs</span>
                    )}
                    {sp.metrics_snapshot_json.streak_months !== undefined && (
                      <span>Streak: {sp.metrics_snapshot_json.streak_months} Months</span>
                    )}
                  </div>
                  {sp.patron_slug && (
                    <Link href={`/patrons/${sp.patron_slug}`} className="off-cta">
                      Visit Legacy Page →
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Live Two-Bucket Temple Needs Board */}
          <TempleNeedsBoardClient
            needs={urgentNeeds.slice(0, 4)}
            compact
            bucket1Heading={t(dict, "needs.bucket1_title", "Bucket 1 · Instant Money")}
            bucket2Heading={t(dict, "needs.bucket2_title", "Bucket 2 · Drop Goods (SST-ID)")}
          />
        </div>
      </section>

      {/* BAND 3: Dollar-a-Day & Daily Sankalp Sponsorships + IRS Pub. 598 Circle */}
      <section className="sst-section sst-bg-warm">
        <div className="ctr space-y-10">
          <div className="dollar-day">
            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[var(--gold-b)]">
                Daily Temple Seva &amp; Yajman Sankalp
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                Dollar-a-Day Shakti Deep &amp; Daily Sankalp Sponsorships
              </h2>
              <p className="text-base text-[var(--gold-p)]/85 leading-relaxed">
                Pt. Suresh Acharya recites your family’s names and Gotra live during morning Chandi Path &amp; Aarti.
                Choose a daily lifeline or sponsor an auspicious family celebration day.
              </p>
              <div className="flex flex-wrap gap-3 justify-center pt-1">
                <Link href="/sponsorships" className="dd-amt">$1 / day · Shakti Deep</Link>
                <Link href="/sponsorships" className="dd-amt">$51 · Chandi Path</Link>
                <Link href="/sponsorships" className="dd-amt">$101 · Flower Shringar</Link>
                <Link href="/sponsorships" className="dd-amt">$151 · Akhanda Jyoti</Link>
                <Link href="/sponsorships" className="dd-amt">$501 · Sunday Annadanam</Link>
              </div>
              <div className="pt-2">
                <Link href="/sponsorships" className="dd-cta">
                  Reserve Sankalp Date or Daily Seva →
                </Link>
              </div>
            </div>
          </div>

          <div className="ppt-box-single">
            <div className="ppt-box-head-single">
              <h3>IRS Pub. 598 Community Business Seva Partners &amp; Patron Directory</h3>
              <Link href="/patrons" className="text-xs uppercase tracking-widest text-[var(--gold-p)] font-semibold hover:underline">
                Explore $1,000+ Patrons →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="ppt-table-merged">
                <thead>
                  <tr>
                    <th>Community Partner</th>
                    <th>Seva Area</th>
                    <th>City</th>
                  </tr>
                </thead>
                <tbody>
                  {businessPartners.map((bp) => (
                    <tr key={bp.id}>
                      <td className="font-semibold text-[var(--crimson-d)]">{bp.business_name}</td>
                      <td className="text-[var(--textm)]">{bp.neutral_service_line}</td>
                      <td className="text-[var(--textm)]">{bp.city_state}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4: Deities Enshrined at Sri Shakti Mandir (Exact .deity-panth-grid, Full Unwrapped Names) */}
      <section className="sst-section sst-bg-deities">
        <div className="ctr space-y-10">
          <div className="sec-head ctrd">
            <p className="seyebrow">Sacred Murtis of Our Sanctum</p>
            <h2 className="stitle">Deities Enshrined at Sri Shakti Mandir</h2>
            <span className="stitle-h">गर्भगृह के १४ पावन देवी-देवता</span>
            <div className="gbar" />
            <p className="sbody">
              All 14 consecrated shrines at our Carrollton sanctum — click any deity for Mool Mantra in Devanagari &amp; IAST, auspicious days, and daily Aarti stotras.
            </p>
          </div>

          <div className="deity-panth-grid">
            {deities.map((d) => (
              <Link key={d.id} href={`/deities/${d.slug}`} className="dp-card">
                <img src={d.primary_image_url} alt={d.name} className="dp-photo" />
                <div className="dp-e">{d.name}</div>
                <div className="dp-h">{d.mool_mantra_devanagari}</div>
              </Link>
            ))}
          </div>

          <div className="text-center">
            <Link href="/deities" className="btn-p">
              Explore All 14 Shrines &amp; Mantras →
            </Link>
          </div>
        </div>
      </section>

      {/* BAND 5: Upcoming Festivals & Daily Sanctum Shringar Gallery (Zero Purple Banner Drift) */}
      <section className="sst-section sst-bg-warm">
        <div className="ctr space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="sec-head">
                <p className="seyebrow">Panchang &amp; Annual Utsavs</p>
                <h2 className="stitle">Upcoming Sacred Celebrations</h2>
                <span className="stitle-h">आगामी उत्सव एवं महाप्रसाद</span>
                <div className="gbar" />
                <p className="sbody">
                  Every festival and tithi on our calendar loads live from the Carrollton Panchang database with free family prasad RSVP.
                </p>
              </div>
              {grandOpening && (
                <div className="sst-card sst-card-gold p-6 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-widest text-[var(--crimson)]">
                    Featured Sanctuary Milestone · {formatChicagoDate(grandOpening.starts_at)}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">{grandOpening.title}</h3>
                  <p className="text-sm text-[var(--textm)] leading-relaxed">{grandOpening.description}</p>
                  <div className="pt-1">
                    <Link href={`/events/${grandOpening.slug}`} className="btn-p">
                      Free Prasad RSVP &amp; Sankalp →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {events.slice(0, 5).map((ev, idx) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className={`aev-row ${idx === 0 ? "aev-next" : ""}`}
                >
                  <div className="min-w-[68px] text-center bg-[var(--warm)] border border-[var(--sand)] px-2.5 py-2 shrink-0">
                    <span className="font-display text-lg font-bold text-[var(--crimson-d)] block leading-none">
                      {formatChicagoDate(ev.starts_at).split(",")[0]}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-[var(--textm)]">
                      {formatChicagoTime(ev.starts_at)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-base font-semibold text-[var(--crimson-d)]">{ev.title}</div>
                    <div className="text-sm text-[var(--textm)]">{ev.campus_zone} · {ev.prasad_served ? "Maha Prasad Served" : "Sanctum Gathering"}</div>
                  </div>
                </Link>
              ))}
              <div className="pt-2">
                <Link href="/calendar" className="off-cta">
                  Open Full 2026–2027 Carrollton Panchang →
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-5 pt-4 border-t border-[var(--sand)]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="seyebrow">Today’s Sanctum Shringar</p>
                <h2 className="stitle">Daily Darshan &amp; Memory Gallery</h2>
                {latestDarshan && (
                  <p className="text-sm text-[var(--textm)]">
                    Latest Shringar: <strong>{latestDarshan.alankar_theme}</strong> · Yajman: {latestDarshan.yajman_name ?? "Temple Parivar"}
                  </p>
                )}
              </div>
              <Link href="/gallery" className="off-cta">
                Open Full Gallery →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredGallery.map((g) => (
                <Link key={g.id} href="/gallery" className="sst-card sst-card-gold overflow-hidden block no-underline group">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={g.media_url}
                      alt={g.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-4 text-sm font-medium text-[var(--text)] leading-snug">{g.caption}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 6: Head Priest Guidance & Campus Offerings */}
      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="sst-card sst-card-tri p-7 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-3 flex flex-col items-center text-center">
              <div className="h-44 w-44 rounded-full overflow-hidden border-2 border-[var(--gold)] bg-[var(--sand)]">
                <img
                  src={leadership.head_priest.image}
                  alt={leadership.head_priest.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)] mt-3">
                {leadership.head_priest.role}
              </div>
            </div>
            <div className="md:col-span-9 space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--crimson-d)]">
                {leadership.head_priest.name}
              </h2>
              <p className="text-base text-[var(--textm)] leading-relaxed">{leadership.head_priest.bio}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/pujas" className="btn-p">
                  Book Temple or Home Puja →
                </Link>
                <Link href="/puja-samagri" className="btn-o-dark">
                  Puja Samagri Checklists →
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="sst-card sst-card-saffron p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">Gurukul &amp; Culture</div>
              <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
                8-Language Gurukul &amp; Yoga
              </h3>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Weekend Hindi, Sanskrit, Gujarati, Marathi, Telugu, Punjabi &amp; Bengali classes, Bal-Vikas, and daily Hatha Yoga.
              </p>
              <Link href="/programs" className="off-cta">Explore Programs →</Link>
            </article>

            <article className="sst-card sst-card-gold p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--crimson)]">Sanctuary Campus</div>
              <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
                Wedding &amp; Prayer Hall Rentals
              </h3>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Reserve our Carrollton Prayer Hall or Annadanam Dining Hall for Mata Ki Chowki, Vivah, or family milestones with zero double-bookings.
              </p>
              <Link href="/facilities-rental" className="off-cta">Book Temple Hall →</Link>
            </article>

            <article className="sst-card p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--crimson)]">IRS Tax-Exempt Governance</div>
              <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
                Trustees &amp; IRS Compliance
              </h3>
              <p className="text-sm text-[var(--textm)] leading-relaxed">
                Inspect live PostgreSQL designated fund balances, dual-custody cash audit logs, and our Carrollton Board of Trustees.
              </p>
              <Link href="/governance" className="off-cta">Trust &amp; Transparency →</Link>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
