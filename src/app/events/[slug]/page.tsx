import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Users } from "lucide-react";
import { NotFoundError } from "@/lib/errors";
import { formatChicagoDate, formatChicagoTime, formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getEventDetailData } from "@/modules/calendar-panchang/services/calendar.service";
import { EventRsvpClient } from "@/components/features/EventRsvpClient";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale } = await getRequestLocaleAndProfile();

  let data;
  try {
    data = await getEventDetailData(slug, locale);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }
  const { event, packages } = data;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="card-sacred overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        <div className="aspect-[16/10] lg:aspect-auto overflow-hidden">
          <img src={event.banner_image_url} alt={event.title} className="w-full h-full object-cover" />
        </div>
        <div className="p-6 sm:p-8 space-y-4 flex flex-col justify-center">
          <span className="inline-block w-fit rounded-full bg-[var(--crimson)] text-white px-3 py-1 text-xs font-bold">
            {event.event_type.replace(/_/g, " ")}
          </span>
          <h1 className="font-display text-3xl font-bold">{event.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)]">{event.description}</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex items-center gap-2 font-semibold">
              <Calendar className="h-4 w-4 text-[var(--crimson)]" />
              <span>
                {formatChicagoDate(event.starts_at)} · {formatChicagoTime(event.starts_at)} CT
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--crimson)]" />
              <span>{event.campus_zone} · 1507 W Hebron Pkwy, Carrollton, TX</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-800 font-semibold">
              <Users className="h-4 w-4" />
              <span>{event.rsvp_count} Devotees Registered · Free Prasad Open to All</span>
            </div>
          </div>
        </div>
      </div>

      {packages.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold">Utsav Yajman Sponsorship Packages</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {packages.map((pk) => (
              <div key={pk.id} className="card-sacred p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="font-display text-2xl font-bold text-[var(--crimson-dk)]">
                    {formatUsdFromCents(pk.amount_cents)}
                  </div>
                  <div className="font-bold text-base mt-1">{pk.title}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">
                    Includes Priest Sankalp · {pk.claimed_slots}/{pk.max_slots ?? "∞"} claimed
                  </div>
                </div>
                <Link
                  href="/sponsorships"
                  className="tap-target rounded-full bg-[var(--crimson)] text-white text-center font-bold py-2.5 text-xs"
                >
                  Sponsor This Tier →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {event.rsvp_enabled && <EventRsvpClient eventSlug={event.slug} />}
    </div>
  );
}
