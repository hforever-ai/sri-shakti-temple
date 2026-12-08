import crypto from "node:crypto";
import { z } from "zod";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import type { SupportedLocale } from "@/lib/i18n";
import {
  findDeityBySlug,
  getLatestDailyDarshan,
  getPrimaryLiveStream,
  insertFacilityBooking,
  insertProgramEnrollment,
  insertPujaBooking,
  insertVirtualOffering,
  listAartiStotras,
  listDeities,
  listFacilitySpaces,
  listMediaGallery,
  listPrograms,
  listPujaServices,
  listSamagriByPuja,
} from "../repositories/worship.repository";

const offeringSchema = z.object({
  offeringType: z.enum(["DIYA", "BELL", "FLOWER"]),
  devoteeDisplayName: z.string().trim().min(2).max(80),
  city: z.string().trim().max(60).optional().default("Carrollton, TX"),
});

const pujaBookingSchema = z.object({
  pujaSlug: z.string().min(2),
  locationMode: z.enum(["AT_TEMPLE", "AT_HOME", "LIVE_VIDEO"]),
  requestedStartAt: z.string().min(8),
  sankalpNames: z.string().trim().min(2).max(200),
  gotra: z.string().trim().max(80).optional().nullable(),
  nakshatra: z.string().trim().max(80).optional().nullable(),
  homeAddress: z.string().trim().max(240).optional().nullable(),
  specialNotes: z.string().trim().max(300).optional().nullable(),
});

const enrollmentSchema = z.object({
  programId: z.string().uuid(),
  participantName: z.string().trim().min(2).max(120),
  ageGroup: z.string().trim().min(2).max(60),
  languageTrack: z.string().trim().min(2).max(60),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(7).max(24),
});

const facilityBookingSchema = z.object({
  spaceId: z.string().uuid(),
  eventTitle: z.string().trim().min(3).max(120),
  startsAt: z.string().min(8),
  endsAt: z.string().min(8),
  expectedGuests: z.coerce.number().int().min(5).max(1000),
  contactName: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().min(7).max(24),
});

export async function getAllDeities(locale: SupportedLocale) {
  return listDeities(locale);
}

export async function getDeityPageData(slug: string, locale: SupportedLocale) {
  const deity = await findDeityBySlug(slug, locale);
  if (!deity) {
    throw new NotFoundError(`Shrine not found: ${slug}`);
  }
  const stotras = await listAartiStotras(locale, deity.id);
  return { deity, stotras };
}

export async function getLiveDarshanExperience(locale: SupportedLocale) {
  const [stream, stotras, latestDarshan, deities] = await Promise.all([
    getPrimaryLiveStream(),
    listAartiStotras(locale),
    getLatestDailyDarshan(locale),
    listDeities(locale),
  ]);
  return { stream, stotras, latestDarshan, deities };
}

export async function recordVirtualOffering(rawInput: unknown) {
  const parsed = offeringSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid offering request.");
  }
  return insertVirtualOffering(parsed.data);
}

export async function getHomepageDarshanAndGallery(locale: SupportedLocale) {
  const [latestDarshan, featuredGallery, deities] = await Promise.all([
    getLatestDailyDarshan(locale),
    listMediaGallery(locale, true),
    listDeities(locale),
  ]);
  return { latestDarshan, featuredGallery, deities };
}

export async function getFullMediaGallery(locale: SupportedLocale) {
  return listMediaGallery(locale, false);
}

export async function getPujasAndSamagri(locale: SupportedLocale) {
  const pujas = await listPujaServices(locale);
  const firstSamagri = pujas[0] ? await listSamagriByPuja(pujas[0].id, locale) : [];
  return { pujas, firstSamagri };
}

export async function getPujaDetail(slug: string, locale: SupportedLocale) {
  const pujas = await listPujaServices(locale);
  const puja = pujas.find((p) => p.slug === slug);
  if (!puja) {
    throw new NotFoundError(`Puja service not found: ${slug}`);
  }
  const samagri = await listSamagriByPuja(puja.id, locale);
  return { puja, samagri };
}

export async function submitPujaBooking(rawInput: unknown, locale: SupportedLocale) {
  const parsed = pujaBookingSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid puja booking.");
  }
  const d = parsed.data;
  const pujas = await listPujaServices(locale);
  const service = pujas.find((p) => p.slug === d.pujaSlug);
  if (!service) {
    throw new NotFoundError("Selected puja service was not found.");
  }
  const bookingRef = `SST-PUJA-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  await insertPujaBooking({
    bookingRef,
    pujaServiceId: service.id,
    locationMode: d.locationMode,
    requestedStartAt: d.requestedStartAt,
    sankalpNames: d.sankalpNames,
    gotra: d.gotra ?? null,
    nakshatra: d.nakshatra ?? null,
    homeAddress: d.homeAddress ?? null,
    specialNotes: d.specialNotes ?? null,
  });
  return { bookingRef, serviceName: service.name };
}

export async function getCommunityPrograms(locale: SupportedLocale) {
  return listPrograms(locale);
}

export async function submitProgramEnrollment(rawInput: unknown) {
  const parsed = enrollmentSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid program enrollment.");
  }
  return insertProgramEnrollment(parsed.data);
}

export async function getFacilityRentalSpaces(locale: SupportedLocale) {
  return listFacilitySpaces(locale);
}

export async function submitFacilityBooking(rawInput: unknown) {
  const parsed = facilityBookingSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid facility booking request.");
  }
  if (new Date(parsed.data.endsAt) <= new Date(parsed.data.startsAt)) {
    throw new ValidationError("End time must be after start time.");
  }
  try {
    return await insertFacilityBooking(parsed.data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("exclude") || msg.includes("conflict")) {
      throw new ConflictError("That hall already has an overlapping booking in the chosen window.");
    }
    throw err;
  }
}
