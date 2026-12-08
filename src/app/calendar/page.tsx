import React from "react";
import Link from "next/link";
import { Calendar, Download, Sparkles } from "lucide-react";
import { formatChicagoDate, formatChicagoTime } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getTodayAndUpcomingCalendar } from "@/modules/calendar-panchang/services/calendar.service";

export const dynamic = "force-dynamic";

export default async function CalendarPanchangPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { todayPanchang, upcomingVrats, events } = await getTodayAndUpcomingCalendar(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-gold)] pb-5">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
            Vikram Samvat 2083–2084 · America/Chicago
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            2026–2027 Carrollton Panchang, Festivals & Vrat Calendar
          </h1>
        </div>
        <a
          href="/api/calendar/ics"
          className="tap-target inline-flex items-center gap-2 rounded-full bg-[var(--night)] text-[var(--gold-pale)] px-5 py-2.5 text-sm font-bold hover:bg-[var(--crimson)] transition"
        >
          <Download className="h-4 w-4" /> Subscribe .ICS (Apple / Google Calendar)
        </a>
      </header>

      {/* Today's Panchang Hero */}
      {todayPanchang && (
        <section className="card-sacred p-6 bg-gradient-to-br from-white to-[var(--cream-warm)] grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 space-y-1">
            <div className="text-xs font-bold uppercase text-[var(--crimson)]">Today’s Panchang · Carrollton, TX</div>
            <h2 className="font-display text-2xl font-bold">
              {todayPanchang.lunar_month_purnimanta} · {todayPanchang.paksha} {todayPanchang.tithi_name}
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Vikram Samvat {todayPanchang.vikram_samvat} · Nakshatra: <strong>{todayPanchang.nakshatra_name}</strong>
            </p>
          </div>
          <div className="text-sm space-y-1">
            <div className="text-xs font-bold text-[var(--text-muted)] uppercase">Sun & Abhijit</div>
            <div>Sunrise: <strong>{formatChicagoTime(todayPanchang.sunrise_at)}</strong></div>
            <div>Sunset: <strong>{formatChicagoTime(todayPanchang.sunset_at)}</strong></div>
            <div className="text-emerald-800 font-semibold">
              Abhijit: {formatChicagoTime(todayPanchang.abhijit_start)} – {formatChicagoTime(todayPanchang.abhijit_end)}
            </div>
          </div>
          <div className="text-sm space-y-1">
            <div className="text-xs font-bold text-[var(--text-muted)] uppercase">Rahu Kaalam</div>
            <div className="text-red-800 font-semibold">
              {formatChicagoTime(todayPanchang.rahu_kaalam_start)} – {formatChicagoTime(todayPanchang.rahu_kaalam_end)} CT
            </div>
          </div>
        </section>
      )}

      {/* Major Festivals & Recurring Events */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[var(--crimson)]" />
          <span>Major Utsavs & Weekly Gatherings</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <Link
              key={ev.id}
              href={`/events/${ev.slug}`}
              className={`card-sacred overflow-hidden flex flex-col justify-between hover:border-[var(--crimson)] transition ${
                ev.is_major_red_highlight ? "border-2 border-[var(--crimson)]/60" : ""
              }`}
            >
              <div>
                <div className="aspect-[16/9] overflow-hidden relative">
                  <img src={ev.banner_image_url} alt={ev.title} className="w-full h-full object-cover" />
                  {ev.is_major_red_highlight && (
                    <span className="absolute top-3 left-3 rounded-full bg-[var(--crimson)] text-white px-3 py-1 text-xs font-bold">
                      Major Utsav
                    </span>
                  )}
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-xs font-bold text-[var(--saffron)]">
                    {formatChicagoDate(ev.starts_at)} · {formatChicagoTime(ev.starts_at)} CT
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text)]">{ev.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">{ev.description}</p>
                </div>
              </div>
              <div className="px-4 pb-4 flex items-center justify-between text-xs font-bold text-[var(--crimson)]">
                <span>{ev.prasad_served ? "Maha Prasad Served" : ev.campus_zone}</span>
                <span>Details & RSVP →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming Ekadashi & Purnima Vrats */}
      <section className="card-sacred p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--saffron)]" />
          <span>Upcoming Vrat Observances (Ekadashi, Purnima & Pradosh)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {upcomingVrats.map((v) => (
            <div key={v.panchang_date} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-3 text-xs space-y-1">
              <div className="font-bold text-[var(--crimson-dk)]">{formatChicagoDate(v.panchang_date)}</div>
              <div className="font-semibold text-[var(--text)]">
                {v.ekadashi_name ?? (v.is_purnima ? "Purnima (Satyanarayan)" : v.is_amavasya ? "Amavasya" : v.tithi_name)}
              </div>
              <div className="text-[var(--text-muted)]">
                {v.lunar_month_purnimanta} {v.paksha} · {v.nakshatra_name}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
