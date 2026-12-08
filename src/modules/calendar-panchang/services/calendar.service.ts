import crypto from "node:crypto";
import { z } from "zod";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { getChicagoTodayIso } from "@/lib/format";
import type { SupportedLocale } from "@/lib/i18n";
import type { RsvpConfirmation } from "../models/calendar.model";
import {
  findEventBySlug,
  findPanchangByDate,
  insertEventRsvp,
  listEventPackages,
  listPublishedEvents,
  listUpcomingVratDays,
} from "../repositories/calendar.repository";

const rsvpSchema = z.object({
  eventSlug: z.string().min(2).max(120),
  guestName: z.string().trim().min(2).max(120),
  guestEmail: z.string().trim().email(),
  guestPhone: z.string().trim().min(7).max(24),
  adultsCount: z.coerce.number().int().min(1).max(20),
  childrenCount: z.coerce.number().int().min(0).max(20).default(0),
  seniorsCount: z.coerce.number().int().min(0).max(20).default(0),
  wheelchairNeeded: z.boolean().default(false),
  wantsVolunteer: z.boolean().default(false),
});

export async function getTodayAndUpcomingCalendar(
  locale: SupportedLocale,
  filterType?: string
) {
  const todayIso = getChicagoTodayIso();
  const [todayPanchang, upcomingVrats, events] = await Promise.all([
    findPanchangByDate(todayIso),
    listUpcomingVratDays(todayIso, 18),
    listPublishedEvents(locale, filterType),
  ]);
  return { todayIso, todayPanchang, upcomingVrats, events };
}

export async function getEventDetailData(slug: string, locale: SupportedLocale) {
  const event = await findEventBySlug(slug, locale);
  if (!event) {
    throw new NotFoundError(`Event not found: ${slug}`);
  }
  const packages = await listEventPackages(event.id, locale);
  return { event, packages };
}

export async function submitEventRsvp(
  rawInput: unknown,
  locale: SupportedLocale
): Promise<RsvpConfirmation> {
  const parsed = rsvpSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid RSVP payload.");
  }
  const data = parsed.data;
  const event = await findEventBySlug(data.eventSlug, locale);
  if (!event) {
    throw new NotFoundError("Event does not exist or is no longer open.");
  }
  const checkinCode = `SST-RSVP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const inserted = await insertEventRsvp({
    eventId: event.id,
    guestName: data.guestName,
    guestEmail: data.guestEmail,
    guestPhone: data.guestPhone,
    adultsCount: data.adultsCount,
    childrenCount: data.childrenCount,
    seniorsCount: data.seniorsCount,
    wheelchairNeeded: data.wheelchairNeeded,
    wantsVolunteer: data.wantsVolunteer,
    checkinCode,
  });

  return {
    id: inserted.id,
    checkinCode,
    eventSlug: event.slug,
    eventTitle: event.title,
    totalGuests: data.adultsCount + data.childrenCount + data.seniorsCount,
  };
}

function toIcsUtc(dateStr: string): string {
  return new Date(dateStr).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export async function generateTempleCalendarIcs(locale: SupportedLocale): Promise<string> {
  const events = await listPublishedEvents(locale);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sri Shakti Temple Carrollton TX//Panchang Calendar//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:Sri Shakti Temple Carrollton Festivals",
    "X-WR-TIMEZONE:America/Chicago",
  ];
  for (const ev of events) {
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${ev.id}@srishaktitemple.org`);
    lines.push(`DTSTART:${toIcsUtc(ev.starts_at)}`);
    lines.push(`DTEND:${toIcsUtc(ev.ends_at)}`);
    lines.push(`SUMMARY:${ev.title.replace(/,/g, "\\,")}`);
    lines.push(`LOCATION:Sri Shakti Temple\\, 1507 W Hebron Pkwy\\, Carrollton\\, TX 75010`);
    lines.push(`DESCRIPTION:${ev.description.replace(/\r?\n/g, " ").replace(/,/g, "\\,")}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
