import React from "react";
import Link from "next/link";
import { formatChicagoDate, formatChicagoTime } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getTodayAndUpcomingCalendar } from "@/modules/calendar-panchang/services/calendar.service";

export const dynamic = "force-dynamic";

export default async function CalendarPanchangPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { todayPanchang, upcomingVrats, events } = await getTodayAndUpcomingCalendar(locale);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr flex flex-wrap items-end justify-between gap-4">
          <div className="sec-head">
            <p className="seyebrow">Vikram Samvat 2083–2084 · America/Chicago</p>
            <h1 className="stitle">2026–2027 Carrollton Panchang, Festivals &amp; Vrat Calendar</h1>
            <span className="stitle-h">पंचांग, एकादशी, पूर्णिमा एवं वार्षिक उत्सव</span>
            <div className="gbar" />
          </div>
          <a href="/api/calendar/ics" className="tap-target btn-p">
            Subscribe .ICS Calendar ↓
          </a>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-12">
          {/* Today's Panchang */}
          {todayPanchang && (
            <div className="sst-card sst-card-gold p-6 sm:p-8 grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-2 space-y-1">
                <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  Today’s Panchang · Carrollton, TX
                </div>
                <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
                  {todayPanchang.lunar_month_purnimanta} · {todayPanchang.paksha} {todayPanchang.tithi_name}
                </h2>
                <p className="text-sm text-[var(--textm)]">
                  Vikram Samvat {todayPanchang.vikram_samvat} · Nakshatra: <strong>{todayPanchang.nakshatra_name}</strong>
                </p>
              </div>
              <div className="text-sm space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--textm)]">Sun &amp; Abhijit</div>
                <div>Sunrise: <strong>{formatChicagoTime(todayPanchang.sunrise_at)}</strong></div>
                <div>Sunset: <strong>{formatChicagoTime(todayPanchang.sunset_at)}</strong></div>
                <div className="text-[#14532D] font-semibold">
                  Abhijit: {formatChicagoTime(todayPanchang.abhijit_start)} – {formatChicagoTime(todayPanchang.abhijit_end)}
                </div>
              </div>
              <div className="text-sm space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--textm)]">Rahu Kaalam</div>
                <div className="text-[var(--crimson-d)] font-semibold">
                  {formatChicagoTime(todayPanchang.rahu_kaalam_start)} – {formatChicagoTime(todayPanchang.rahu_kaalam_end)} CT
                </div>
              </div>
            </div>
          )}

          {/* Major Festivals & Recurring Events */}
          <div className="space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--crimson-d)]">
              Major Utsavs &amp; Weekly Gatherings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className="sst-card overflow-hidden flex flex-col justify-between no-underline hover:border-[var(--crimson)]"
                >
                  <div>
                    <div className="aspect-[16/9] overflow-hidden relative">
                      <img src={ev.banner_image_url} alt={ev.title} className="w-full h-full object-cover" />
                      {ev.is_major_red_highlight && (
                        <span className="absolute top-3 left-3 bg-[var(--crimson)] text-white px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                          Major Utsav
                        </span>
                      )}
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--saffron)]">
                        {formatChicagoDate(ev.starts_at)} · {formatChicagoTime(ev.starts_at)} CT
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--crimson-d)]">{ev.title}</h3>
                      <p className="text-sm text-[var(--textm)] leading-relaxed">{ev.description}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-2 border-t border-[var(--sand)] flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--crimson)]">
                    <span>{ev.prasad_served ? "Maha Prasad Served" : ev.campus_zone}</span>
                    <span>Details &amp; RSVP →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming Ekadashi & Purnima Vrats Table */}
          <div className="ppt-box-single">
            <div className="ppt-box-head-single saffron-head">
              <h3>Upcoming Vrat Observances (Ekadashi, Purnima &amp; Amavasya)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="ppt-table-merged">
                <thead>
                  <tr>
                    <th>Carrollton Date</th>
                    <th>Tithi / Vrat</th>
                    <th>Lunar Month &amp; Nakshatra</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingVrats.map((v) => (
                    <tr key={v.panchang_date}>
                      <td className="font-semibold text-[var(--crimson-d)]">{formatChicagoDate(v.panchang_date)}</td>
                      <td className="font-medium">
                        {v.ekadashi_name ?? (v.is_purnima ? "Purnima (Satyanarayan)" : v.is_amavasya ? "Amavasya" : v.tithi_name)}
                      </td>
                      <td className="text-[var(--textm)]">
                        {v.lunar_month_purnimanta} {v.paksha} · {v.nakshatra_name}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
