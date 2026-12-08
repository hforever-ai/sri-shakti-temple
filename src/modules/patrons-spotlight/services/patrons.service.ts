import { NotFoundError } from "@/lib/errors";
import {
  findPatronBySlug,
  listBusinessSevaPartners,
  listCurrentSpotlights,
  listDonorOfMonthCandidates,
  listPatronPinnedNeedSets,
  listPublishedPatrons,
} from "../repositories/patrons.repository";

export async function getPatronsWallAndSpotlights() {
  const [patrons, spotlights, businessPartners] = await Promise.all([
    listPublishedPatrons(),
    listCurrentSpotlights(),
    listBusinessSevaPartners(),
  ]);
  return { patrons, spotlights, businessPartners };
}

export async function getPatronLegacyPage(slug: string) {
  const patron = await findPatronBySlug(slug);
  if (!patron) {
    throw new NotFoundError(`Patron legacy page not found: ${slug}`);
  }
  const wishlistSets = await listPatronPinnedNeedSets(patron.id);
  return { patron, wishlistSets };
}

export async function getSpotlightCandidatesForAdmin() {
  return listDonorOfMonthCandidates();
}
