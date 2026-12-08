import { queryOne, queryRows } from "@/lib/db";
import type {
  BusinessSevaPartner,
  DonorCandidateRow,
  PatronProfileSummary,
  SevaSpotlightItem,
} from "../models/patrons.model";

export async function listPublishedPatrons(): Promise<PatronProfileSummary[]> {
  return queryRows<PatronProfileSummary>(
    `SELECT p.id,
            p.family_id,
            p.slug,
            p.tier_code,
            CASE WHEN p.is_anonymous THEN 'Anonymous Founding Patron' ELSE p.display_title END AS display_title,
            p.honoree_dedication,
            p.native_roots,
            p.family_blessing_note,
            p.show_gotra,
            CASE WHEN p.show_gotra AND NOT p.is_anonymous THEN f.gotra ELSE NULL END AS gotra,
            CONCAT(f.city, ', ', f.state_code) AS city_state,
            p.qr_wall_code,
            COALESCE(v.lifetime_donated_cents, 0)::int AS lifetime_donated_cents,
            COALESCE(v.p2p_referred_cents, 0)::int AS p2p_referred_cents,
            COALESCE(p.published_at, p.created_at)::text AS published_at
     FROM patron_profiles p
     JOIN families f ON f.id = p.family_id
     LEFT JOIN v_family_giving_360 v ON v.family_id = p.family_id
     WHERE p.approval_status = 'PUBLISHED'
     ORDER BY COALESCE(v.lifetime_donated_cents, 0) DESC, p.created_at ASC`
  );
}

export async function findPatronBySlug(slug: string): Promise<PatronProfileSummary | null> {
  return queryOne<PatronProfileSummary>(
    `SELECT p.id,
            p.family_id,
            p.slug,
            p.tier_code,
            CASE WHEN p.is_anonymous THEN 'Anonymous Founding Patron' ELSE p.display_title END AS display_title,
            p.honoree_dedication,
            p.native_roots,
            p.family_blessing_note,
            p.show_gotra,
            CASE WHEN p.show_gotra AND NOT p.is_anonymous THEN f.gotra ELSE NULL END AS gotra,
            CONCAT(f.city, ', ', f.state_code) AS city_state,
            p.qr_wall_code,
            COALESCE(v.lifetime_donated_cents, 0)::int AS lifetime_donated_cents,
            COALESCE(v.p2p_referred_cents, 0)::int AS p2p_referred_cents,
            COALESCE(p.published_at, p.created_at)::text AS published_at
     FROM patron_profiles p
     JOIN families f ON f.id = p.family_id
     LEFT JOIN v_family_giving_360 v ON v.family_id = p.family_id
     WHERE p.slug = $1 AND p.approval_status = 'PUBLISHED'
     LIMIT 1`,
    [slug]
  );
}

export async function listPatronPinnedNeedSets(patronProfileId: string): Promise<
  Array<{
    need_set_id: string;
    need_name: string;
    set_number: number;
    quantity_in_set: number;
    unit_name: string;
    bucket_type: string;
    equivalent_amount_cents: number | null;
    status: string;
  }>
> {
  return queryRows(
    `SELECT pw.need_set_id,
            COALESCE(en.translated_text, n.slug) AS need_name,
            s.set_number,
            s.quantity_in_set,
            n.unit_name,
            n.bucket_type,
            s.equivalent_amount_cents::int AS equivalent_amount_cents,
            s.status
     FROM patron_wishlist_pins pw
     JOIN temple_need_sets s ON s.id = pw.need_set_id
     JOIN temple_needs n ON n.id = s.need_id
     LEFT JOIN entity_translations en ON en.entity_type = 'temple_need' AND en.entity_id = n.id AND en.field_name = 'name' AND en.locale_code = 'en'
     WHERE pw.patron_profile_id = $1
     ORDER BY pw.sort_order ASC`,
    [patronProfileId]
  );
}

export async function listCurrentSpotlights(): Promise<SevaSpotlightItem[]> {
  return queryRows<SevaSpotlightItem>(
    `SELECT s.id,
            s.spotlight_month::text,
            s.spotlight_category,
            s.display_name,
            p.slug AS patron_slug,
            s.metrics_snapshot_json
     FROM seva_spotlights s
     LEFT JOIN patron_profiles p ON p.id = s.patron_profile_id
     WHERE s.published_at IS NOT NULL
     ORDER BY s.spotlight_month DESC, s.spotlight_category ASC
     LIMIT 4`
  );
}

export async function listDonorOfMonthCandidates(): Promise<DonorCandidateRow[]> {
  return queryRows<DonorCandidateRow>(
    `SELECT family_id,
            family_display_name,
            patron_slug,
            tier_code,
            candidate_track,
            current_month_donated_cents::int AS current_month_donated_cents,
            lifetime_donated_cents::int AS lifetime_donated_cents,
            current_month_goods_count,
            active_recurring_streak_months,
            p2p_referred_cents::int AS p2p_referred_cents,
            current_month_volunteer_hours::float8 AS current_month_volunteer_hours,
            composite_seva_score::float8 AS composite_seva_score
     FROM v_donor_of_month_candidates
     LIMIT 10`
  );
}

export async function listBusinessSevaPartners(): Promise<BusinessSevaPartner[]> {
  return queryRows<BusinessSevaPartner>(
    `SELECT id, business_name, logo_url, website_url, city_state, neutral_service_line, seva_category, tier_level
     FROM business_seva_partners
     WHERE is_irs_598_verified = TRUE
       AND active_to >= CURRENT_DATE
     ORDER BY CASE tier_level WHEN 'GOLD' THEN 1 WHEN 'SILVER' THEN 2 ELSE 3 END, business_name ASC`
  );
}
