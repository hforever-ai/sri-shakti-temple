import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">{event.event_type.replace(/_/g, " ")} · Carrollton Sanctum</p>
            <h1 className="stitle">{event.title}</h1>
            <div className="gbar" />
            <p className="sbody">
              {formatChicagoDate(event.starts_at)} · {formatChicagoTime(event.starts_at)} CT · {event.campus_zone} ·{" "}
              {event.rsvp_count} Devotees Registered
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-8">
          <div className="sst-card overflow-hidden grid grid-cols-1 lg:grid-cols-2">
            <div className="aspect-[16/10] lg:aspect-auto overflow-hidden">
              <img src={event.banner_image_url} alt={event.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-7 space-y-4 flex flex-col justify-center">
              <p className="text-base text-[var(--textm)] leading-relaxed">{event.description}</p>
              <div className="border-t border-[var(--sand)] pt-4 space-y-1.5 text-sm text-[var(--text)]">
                <div><strong>When:</strong> {formatChicagoDate(event.starts_at)} at {formatChicagoTime(event.starts_at)} CT</div>
                <div><strong>Where:</strong> {event.campus_zone} · 1507 W Hebron Pkwy, Carrollton, TX</div>
                <div className="text-[#14532D] font-semibold">
                  {event.rsvp_count} Devotees Registered · Free Prasad Open to All
                </div>
              </div>
            </div>
          </div>

          {packages.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
                Utsav Yajman Sponsorship Packages
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {packages.map((pk) => (
                  <div key={pk.id} className="sst-card sst-card-gold p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="font-display text-2xl font-bold text-[var(--crimson-d)]">
                        {formatUsdFromCents(pk.amount_cents)}
                      </div>
                      <div className="font-semibold text-base text-[var(--text)] mt-1">{pk.title}</div>
                      <div className="text-xs text-[var(--textm)] mt-1">
                        Includes Priest Sankalp · {pk.claimed_slots}/{pk.max_slots ?? "∞"} claimed
                      </div>
                    </div>
                    <Link href="/sponsorships" className="tap-target btn-p text-center">
                      Sponsor This Tier →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {event.rsvp_enabled && <EventRsvpClient eventSlug={event.slug} />}
        </div>
      </section>
    </div>
  );
}
