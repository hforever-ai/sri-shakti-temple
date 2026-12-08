import { queryOne, queryRows } from "@/lib/db";
import type { SupportedLocale } from "@/lib/i18n";
import type {
  EventSponsorshipPackage,
  PanchangDayRecord,
  TempleEvent,
} from "../models/calendar.model";

export async function findPanchangByDate(dateIso: string): Promise<PanchangDayRecord | null> {
  return queryOne<PanchangDayRecord>(
    `SELECT panchang_date::text,
            vikram_samvat,
            lunar_month_purnimanta,
            paksha,
            tithi_name,
            tithi_number,
            nakshatra_name,
            sunrise_at::text,
            sunset_at::text,
            rahu_kaalam_start::text,
            rahu_kaalam_end::text,
            abhijit_start::text,
            abhijit_end::text,
            is_ekadashi,
            ekadashi_name,
            is_pradosh,
            is_purnima,
            is_amavasya,
            is_sankashti,
            is_masik_durgashtami,
            is_masik_shivratri
     FROM panchang_days
     WHERE panchang_date = $1::date
     LIMIT 1`,
    [dateIso]
  );
}

export async function listUpcomingVratDays(fromDateIso: string, limit = 16): Promise<PanchangDayRecord[]> {
  return queryRows<PanchangDayRecord>(
    `SELECT panchang_date::text,
            vikram_samvat,
            lunar_month_purnimanta,
            paksha,
            tithi_name,
            tithi_number,
            nakshatra_name,
            sunrise_at::text,
            sunset_at::text,
            rahu_kaalam_start::text,
            rahu_kaalam_end::text,
            abhijit_start::text,
            abhijit_end::text,
            is_ekadashi,
            ekadashi_name,
            is_pradosh,
            is_purnima,
            is_amavasya,
            is_sankashti,
            is_masik_durgashtami,
            is_masik_shivratri
     FROM panchang_days
     WHERE panchang_date >= $1::date
       AND (is_ekadashi OR is_pradosh OR is_purnima OR is_amavasya OR is_sankashti OR is_masik_durgashtami OR is_masik_shivratri)
     ORDER BY panchang_date ASC
     LIMIT $2`,
    [fromDateIso, limit]
  );
}

export async function listPublishedEvents(
  locale: SupportedLocale,
  filterType?: string
): Promise<TempleEvent[]> {
  const whereType = filterType && filterType !== "ALL" ? "AND e.event_type = $2" : "";
  const params: unknown[] = whereType ? [locale, filterType] : [locale];
  return queryRows<TempleEvent>(
    `SELECT e.id,
            e.slug,
            e.event_type,
            e.deity_id,
            e.recurrence_rrule,
            e.starts_at::text,
            e.ends_at::text,
            COALESCE(e.campus_zone, 'Main Sanctuary') AS campus_zone,
            COALESCE(e.banner_image_url, '/assets/sacred/four_gates.jpg') AS banner_image_url,
            e.rsvp_enabled,
            e.max_capacity,
            e.prasad_served,
            e.is_major_red_highlight,
            COALESCE(et_t.translated_text, en_t.translated_text, e.slug) AS title,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description,
            COALESCE((SELECT SUM(r.adults_count + r.children_count + r.seniors_count)::int FROM event_rsvps r WHERE r.event_id = e.id), 0) AS rsvp_count
     FROM events e
     LEFT JOIN entity_translations et_t ON et_t.entity_type = 'event' AND et_t.entity_id = e.id AND et_t.field_name = 'title' AND et_t.locale_code = $1
     LEFT JOIN entity_translations en_t ON en_t.entity_type = 'event' AND en_t.entity_id = e.id AND en_t.field_name = 'title' AND en_t.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'event' AND et_d.entity_id = e.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'event' AND en_d.entity_id = e.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE e.status = 'PUBLISHED' ${whereType}
     ORDER BY (e.recurrence_rrule IS NOT NULL) ASC, e.starts_at ASC`,
    params
  );
}

export async function findEventBySlug(
  slug: string,
  locale: SupportedLocale
): Promise<TempleEvent | null> {
  return queryOne<TempleEvent>(
    `SELECT e.id,
            e.slug,
            e.event_type,
            e.deity_id,
            e.recurrence_rrule,
            e.starts_at::text,
            e.ends_at::text,
            COALESCE(e.campus_zone, 'Main Sanctuary') AS campus_zone,
            COALESCE(e.banner_image_url, '/assets/sacred/four_gates.jpg') AS banner_image_url,
            e.rsvp_enabled,
            e.max_capacity,
            e.prasad_served,
            e.is_major_red_highlight,
            COALESCE(et_t.translated_text, en_t.translated_text, e.slug) AS title,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description,
            COALESCE((SELECT SUM(r.adults_count + r.children_count + r.seniors_count)::int FROM event_rsvps r WHERE r.event_id = e.id), 0) AS rsvp_count
     FROM events e
     LEFT JOIN entity_translations et_t ON et_t.entity_type = 'event' AND et_t.entity_id = e.id AND et_t.field_name = 'title' AND et_t.locale_code = $1
     LEFT JOIN entity_translations en_t ON en_t.entity_type = 'event' AND en_t.entity_id = e.id AND en_t.field_name = 'title' AND en_t.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'event' AND et_d.entity_id = e.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'event' AND en_d.entity_id = e.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE e.slug = $2 AND e.status = 'PUBLISHED'
     LIMIT 1`,
    [locale, slug]
  );
}

export async function listEventPackages(
  eventId: string,
  locale: SupportedLocale
): Promise<EventSponsorshipPackage[]> {
  return queryRows<EventSponsorshipPackage>(
    `SELECT p.id,
            p.event_id,
            p.tier_code,
            p.amount_cents::int AS amount_cents,
            p.max_slots,
            p.claimed_slots,
            p.includes_sankalp,
            COALESCE(et.translated_text, en.translated_text, p.tier_code) AS title
     FROM event_sponsorship_packages p
     LEFT JOIN entity_translations et ON et.entity_type = 'event_sponsorship' AND et.entity_id = p.id AND et.field_name = 'title' AND et.locale_code = $1
     LEFT JOIN entity_translations en ON en.entity_type = 'event_sponsorship' AND en.entity_id = p.id AND en.field_name = 'title' AND en.locale_code = 'en'
     WHERE p.event_id = $2
     ORDER BY p.sort_order ASC`,
    [locale, eventId]
  );
}

export async function insertEventRsvp(input: {
  eventId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  adultsCount: number;
  childrenCount: number;
  seniorsCount: number;
  wheelchairNeeded: boolean;
  wantsVolunteer: boolean;
  checkinCode: string;
}): Promise<{ id: string }> {
  const row = await queryOne<{ id: string }>(
    `INSERT INTO event_rsvps
      (event_id, guest_name, guest_email, guest_phone, adults_count, children_count, seniors_count, wheelchair_needed, wants_volunteer, checkin_code)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id`,
    [
      input.eventId,
      input.guestName,
      input.guestEmail,
      input.guestPhone,
      input.adultsCount,
      input.childrenCount,
      input.seniorsCount,
      input.wheelchairNeeded,
      input.wantsVolunteer,
      input.checkinCode,
    ]
  );
  if (!row) {
    throw new Error("Failed to persist event RSVP.");
  }
  return row;
}
