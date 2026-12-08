import { queryOne, queryRows } from "@/lib/db";
import type { SupportedLocale } from "@/lib/i18n";
import type {
  AartiStotra,
  DailyDarshanPost,
  DeityShrine,
  FacilitySpace,
  LiveStreamState,
  MediaGalleryItem,
  PujaServiceItem,
  SamagriChecklistItem,
  TempleProgram,
} from "../models/worship.model";

export async function listDeities(locale: SupportedLocale): Promise<DeityShrine[]> {
  return queryRows<DeityShrine>(
    `SELECT d.id,
            d.slug,
            d.sort_order,
            d.mool_mantra_devanagari,
            d.mool_mantra_iast,
            d.auspicious_weekdays,
            d.primary_image_url,
            d.is_featured_triad,
            COALESCE(et_n.translated_text, en_n.translated_text, d.slug) AS name,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description
     FROM deities d
     LEFT JOIN entity_translations et_n ON et_n.entity_type = 'deity' AND et_n.entity_id = d.id AND et_n.field_name = 'name' AND et_n.locale_code = $1
     LEFT JOIN entity_translations en_n ON en_n.entity_type = 'deity' AND en_n.entity_id = d.id AND en_n.field_name = 'name' AND en_n.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'deity' AND et_d.entity_id = d.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'deity' AND en_d.entity_id = d.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE d.is_active = TRUE
     ORDER BY d.sort_order ASC`,
    [locale]
  );
}

export async function findDeityBySlug(slug: string, locale: SupportedLocale): Promise<DeityShrine | null> {
  const rows = await listDeities(locale);
  return rows.find((d) => d.slug === slug) ?? null;
}

export async function listAartiStotras(locale: SupportedLocale, deityId?: string): Promise<AartiStotra[]> {
  const clause = deityId ? "WHERE a.deity_id = $2" : "";
  const params: unknown[] = deityId ? [locale, deityId] : [locale];
  return queryRows<AartiStotra>(
    `SELECT a.id,
            a.slug,
            a.deity_id,
            a.category,
            a.script_devanagari,
            a.script_roman,
            a.recited_weekdays,
            a.recited_time_local::text,
            COALESCE(et.translated_text, en.translated_text, a.slug) AS title
     FROM aarti_stotras a
     LEFT JOIN entity_translations et ON et.entity_type = 'aarti_stotra' AND et.entity_id = a.id AND et.field_name = 'title' AND et.locale_code = $1
     LEFT JOIN entity_translations en ON en.entity_type = 'aarti_stotra' AND en.entity_id = a.id AND en.field_name = 'title' AND en.locale_code = 'en'
     ${clause}
     ORDER BY a.sort_order ASC`,
    params
  );
}

export async function getPrimaryLiveStream(): Promise<LiveStreamState> {
  const stream = await queryOne<{
    id: string;
    stream_mode: LiveStreamState["stream_mode"];
    provider: string;
    embed_or_hls_url: string;
    poster_image_url: string | null;
    is_live_now: boolean;
  }>(
    `SELECT id, stream_mode, provider, embed_or_hls_url, poster_image_url, is_live_now
     FROM live_streams
     ORDER BY updated_at DESC
     LIMIT 1`
  );
  if (!stream) {
    throw new Error("live_streams record missing from database.");
  }
  const countRow = await queryOne<{ total: string }>(`SELECT COUNT(*)::text AS total FROM virtual_offerings`);
  const recentOfferings = await queryRows<LiveStreamState["recentOfferings"][number]>(
    `SELECT id, offering_type, devotee_display_name, city, created_at::text
     FROM virtual_offerings
     ORDER BY created_at DESC
     LIMIT 8`
  );
  return {
    ...stream,
    totalOfferingsCount: Number(countRow?.total ?? "0"),
    recentOfferings,
  };
}

export async function insertVirtualOffering(input: {
  offeringType: "DIYA" | "BELL" | "FLOWER";
  devoteeDisplayName: string;
  city: string;
}): Promise<{ id: string }> {
  const row = await queryOne<{ id: string }>(
    `INSERT INTO virtual_offerings (offering_type, devotee_display_name, city)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [input.offeringType, input.devoteeDisplayName, input.city]
  );
  if (!row) throw new Error("Failed to insert virtual offering.");
  return row;
}

export async function getLatestDailyDarshan(locale: SupportedLocale): Promise<DailyDarshanPost | null> {
  return queryOne<DailyDarshanPost>(
    `SELECT dd.id,
            dd.darshan_date::text,
            dd.hero_image_url,
            dd.alankar_theme,
            f.family_display_name AS yajman_name,
            COALESCE(et.translated_text, en.translated_text, 'Sri Shakti Temple') AS deity_name
     FROM daily_darshan_posts dd
     LEFT JOIN families f ON f.id = dd.yajman_family_id
     LEFT JOIN entity_translations et ON et.entity_type = 'deity' AND et.entity_id = dd.deity_id AND et.field_name = 'name' AND et.locale_code = $1
     LEFT JOIN entity_translations en ON en.entity_type = 'deity' AND en.entity_id = dd.deity_id AND en.field_name = 'name' AND en.locale_code = 'en'
     ORDER BY dd.darshan_date DESC
     LIMIT 1`,
    [locale]
  );
}

export async function listMediaGallery(
  locale: SupportedLocale,
  featuredOnly = false
): Promise<MediaGalleryItem[]> {
  const clause = featuredOnly ? "WHERE m.is_featured_homepage = TRUE" : "";
  return queryRows<MediaGalleryItem>(
    `SELECT m.id,
            m.album_category,
            m.media_type,
            m.media_url,
            m.aspect_ratio,
            m.is_featured_homepage,
            COALESCE(et.translated_text, en.translated_text, '') AS caption
     FROM media_gallery_items m
     LEFT JOIN entity_translations et ON et.entity_type = 'media_gallery' AND et.entity_id = m.id AND et.field_name = 'caption' AND et.locale_code = $1
     LEFT JOIN entity_translations en ON en.entity_type = 'media_gallery' AND en.entity_id = m.id AND en.field_name = 'caption' AND en.locale_code = 'en'
     ${clause}
     ORDER BY m.sort_order ASC`,
    [locale]
  );
}

export async function listPujaServices(locale: SupportedLocale): Promise<PujaServiceItem[]> {
  return queryRows<PujaServiceItem>(
    `SELECT p.id,
            p.slug,
            p.service_category,
            p.location_modes,
            p.duration_minutes,
            p.suggested_dakshina_cents::int AS suggested_dakshina_cents,
            COALESCE(et_n.translated_text, en_n.translated_text, p.slug) AS name,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description
     FROM puja_services p
     LEFT JOIN entity_translations et_n ON et_n.entity_type = 'puja_service' AND et_n.entity_id = p.id AND et_n.field_name = 'name' AND et_n.locale_code = $1
     LEFT JOIN entity_translations en_n ON en_n.entity_type = 'puja_service' AND en_n.entity_id = p.id AND en_n.field_name = 'name' AND en_n.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'puja_service' AND et_d.entity_id = p.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'puja_service' AND en_d.entity_id = p.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE p.is_active = TRUE
     ORDER BY p.sort_order ASC`,
    [locale]
  );
}

export async function listSamagriByPuja(pujaServiceId: string, locale: SupportedLocale): Promise<SamagriChecklistItem[]> {
  return queryRows<SamagriChecklistItem>(
    `SELECT s.id,
            s.puja_service_id,
            s.quantity_label,
            s.provided_by_temple,
            s.in_puja_shop_kit,
            COALESCE(et.translated_text, en.translated_text, 'Samagri Item') AS name
     FROM puja_samagri_items s
     LEFT JOIN entity_translations et ON et.entity_type = 'samagri' AND et.entity_id = s.id AND et.field_name = 'name' AND et.locale_code = $1
     LEFT JOIN entity_translations en ON en.entity_type = 'samagri' AND en.entity_id = s.id AND en.field_name = 'name' AND en.locale_code = 'en'
     WHERE s.puja_service_id = $2
     ORDER BY s.sort_order ASC`,
    [locale, pujaServiceId]
  );
}

export async function insertPujaBooking(input: {
  bookingRef: string;
  pujaServiceId: string;
  locationMode: string;
  requestedStartAt: string;
  sankalpNames: string;
  gotra: string | null;
  nakshatra: string | null;
  homeAddress: string | null;
  specialNotes: string | null;
}): Promise<{ id: string }> {
  const row = await queryOne<{ id: string }>(
    `INSERT INTO puja_bookings
      (booking_ref, puja_service_id, location_mode, requested_start_at, sankalp_names, gotra, nakshatra, home_address, special_notes, status)
     VALUES ($1, $2, $3, $4::timestamptz, $5, $6, $7, $8, $9, 'REQUESTED')
     RETURNING id`,
    [
      input.bookingRef,
      input.pujaServiceId,
      input.locationMode,
      input.requestedStartAt,
      input.sankalpNames,
      input.gotra,
      input.nakshatra,
      input.homeAddress,
      input.specialNotes,
    ]
  );
  if (!row) throw new Error("Failed to insert puja booking.");
  return row;
}

export async function listPrograms(locale: SupportedLocale): Promise<TempleProgram[]> {
  return queryRows<TempleProgram>(
    `SELECT p.id,
            p.slug,
            p.program_type,
            p.schedule_summary,
            p.instructor_name,
            p.fee_cents::int AS fee_cents,
            COALESCE(et_n.translated_text, en_n.translated_text, p.slug) AS name,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description
     FROM programs p
     LEFT JOIN entity_translations et_n ON et_n.entity_type = 'program' AND et_n.entity_id = p.id AND et_n.field_name = 'name' AND et_n.locale_code = $1
     LEFT JOIN entity_translations en_n ON en_n.entity_type = 'program' AND en_n.entity_id = p.id AND en_n.field_name = 'name' AND en_n.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'program' AND et_d.entity_id = p.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'program' AND en_d.entity_id = p.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE p.is_active = TRUE
     ORDER BY p.sort_order ASC`,
    [locale]
  );
}

export async function insertProgramEnrollment(input: {
  programId: string;
  participantName: string;
  ageGroup: string;
  languageTrack: string;
  contactEmail: string;
  contactPhone: string;
}): Promise<{ id: string }> {
  const row = await queryOne<{ id: string }>(
    `INSERT INTO program_enrollments
      (program_id, participant_name, participant_age_group, language_track, contact_email, contact_phone, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE')
     RETURNING id`,
    [
      input.programId,
      input.participantName,
      input.ageGroup,
      input.languageTrack,
      input.contactEmail,
      input.contactPhone,
    ]
  );
  if (!row) throw new Error("Failed to insert program enrollment.");
  return row;
}

export async function listFacilitySpaces(locale: SupportedLocale): Promise<FacilitySpace[]> {
  return queryRows<FacilitySpace>(
    `SELECT s.id,
            s.slug,
            s.sqft_approx,
            s.max_capacity,
            COALESCE(et_n.translated_text, en_n.translated_text, s.slug) AS name,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description
     FROM facility_spaces s
     LEFT JOIN entity_translations et_n ON et_n.entity_type = 'facility_space' AND et_n.entity_id = s.id AND et_n.field_name = 'name' AND et_n.locale_code = $1
     LEFT JOIN entity_translations en_n ON en_n.entity_type = 'facility_space' AND en_n.entity_id = s.id AND en_n.field_name = 'name' AND en_n.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'facility_space' AND et_d.entity_id = s.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'facility_space' AND en_d.entity_id = s.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE s.is_active = TRUE
     ORDER BY s.max_capacity DESC`,
    [locale]
  );
}

export async function insertFacilityBooking(input: {
  spaceId: string;
  eventTitle: string;
  startsAt: string;
  endsAt: string;
  expectedGuests: number;
  contactName: string;
  contactPhone: string;
  status?: "REQUESTED" | "CONFIRMED";
}): Promise<{ id: string }> {
  const overlap = await queryOne<{ id: string }>(
    `SELECT id FROM facility_bookings
     WHERE space_id = $1 AND status = 'CONFIRMED'
       AND tstzrange(starts_at, ends_at) && tstzrange($2::timestamptz, $3::timestamptz)
     LIMIT 1`,
    [input.spaceId, input.startsAt, input.endsAt]
  );
  if (overlap) {
    throw new Error("conflict: exclude constraint overlapped confirmed facility booking");
  }
  const row = await queryOne<{ id: string }>(
    `INSERT INTO facility_bookings
      (space_id, event_title, starts_at, ends_at, expected_guests, contact_name, contact_phone, status)
     VALUES ($1, $2, $3::timestamptz, $4::timestamptz, $5, $6, $7, $8)
     RETURNING id`,
    [
      input.spaceId,
      input.eventTitle,
      input.startsAt,
      input.endsAt,
      input.expectedGuests,
      input.contactName,
      input.contactPhone,
      input.status ?? "REQUESTED",
    ]
  );
  if (!row) throw new Error("Failed to insert facility booking.");
  return row;
}
