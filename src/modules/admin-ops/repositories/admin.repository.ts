import { queryOne, queryRows, withTransaction } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import type {
  AdminPledgeDeskRow,
  PortalFamilySummary,
  PriestSankalpEntry,
} from "../models/admin.model";

export async function findUserForLogin(email: string): Promise<{
  id: string;
  email: string;
  full_name: string;
  password_hash: string | null;
} | null> {
  return queryOne(
    `SELECT id, email, full_name, password_hash
     FROM users
     WHERE LOWER(email) = LOWER($1) AND is_active = TRUE
     LIMIT 1`,
    [email]
  );
}

export async function listPledgesForSevakDesk(): Promise<AdminPledgeDeskRow[]> {
  return queryRows<AdminPledgeDeskRow>(
    `SELECT np.id,
            np.signup_id,
            np.pledge_status,
            np.donor_name,
            np.donor_phone,
            np.donor_email,
            np.agreed_due_date::text,
            np.preferred_dropoff_window,
            COALESCE(en.translated_text, n.slug) AS need_name,
            s.set_number,
            s.quantity_in_set,
            n.unit_name,
            np.received_at::text,
            tr.receipt_number AS in_kind_receipt_number
     FROM need_pledges np
     JOIN temple_need_sets s ON s.id = np.need_set_id
     JOIN temple_needs n ON n.id = s.need_id
     LEFT JOIN entity_translations en ON en.entity_type = 'temple_need' AND en.entity_id = n.id AND en.field_name = 'name' AND en.locale_code = 'en'
     LEFT JOIN tax_receipts tr ON tr.need_pledge_id = np.id AND tr.receipt_kind = 'IN_KIND_GOODS_ACK'
     ORDER BY CASE np.pledge_status WHEN 'PLEDGED' THEN 1 WHEN 'FULFILLED' THEN 2 ELSE 3 END, np.created_at DESC`
  );
}

export async function markPledgeReceivedTx(input: {
  signupId: string;
  verifiedByUserId: string;
  receiptNumber: string;
}): Promise<{ signupId: string; receiptNumber: string }> {
  return withTransaction(async (client) => {
    const pRes = await client.query<{
      id: string;
      need_set_id: string;
      family_id: string | null;
      pledge_status: string;
      quantity_in_set: number;
      unit_name: string;
      need_name: string;
    }>(
      `SELECT np.id, np.need_set_id, np.family_id, np.pledge_status, s.quantity_in_set, n.unit_name,
              COALESCE(en.translated_text, n.slug) AS need_name
       FROM need_pledges np
       JOIN temple_need_sets s ON s.id = np.need_set_id
       JOIN temple_needs n ON n.id = s.need_id
       LEFT JOIN entity_translations en ON en.entity_type = 'temple_need' AND en.entity_id = n.id AND en.field_name = 'name' AND en.locale_code = 'en'
       WHERE UPPER(np.signup_id) = UPPER($1)
       FOR UPDATE OF np`,
      [input.signupId]
    );
    const pledge = pRes.rows[0];
    if (!pledge) {
      throw new NotFoundError(`Pledge ${input.signupId} not found.`);
    }

    await client.query(
      `UPDATE need_pledges
       SET pledge_status = 'FULFILLED', received_at = now(), verified_by_user_id = $2
       WHERE id = $1`,
      [pledge.id, input.verifiedByUserId]
    );
    await client.query(`UPDATE temple_need_sets SET status = 'FULFILLED' WHERE id = $1`, [pledge.need_set_id]);

    const itemDesc = `${pledge.quantity_in_set} ${pledge.unit_name} — ${pledge.need_name} (${input.signupId}) — In-Kind Verified at Sevak Desk`;
    await client.query(
      `INSERT INTO tax_receipts
        (receipt_number, family_id, need_pledge_id, receipt_kind, tax_year, gross_amount_cents, in_kind_items_description)
       VALUES ($1, $2, $3, 'IN_KIND_GOODS_ACK', EXTRACT(YEAR FROM now())::int, NULL, $4)
       ON CONFLICT (receipt_number) DO NOTHING`,
      [input.receiptNumber, pledge.family_id, pledge.id, itemDesc]
    );

    return { signupId: input.signupId, receiptNumber: input.receiptNumber };
  });
}

export async function listPriestSankalpSheet(): Promise<PriestSankalpEntry[]> {
  const sponsorships = await queryRows<PriestSankalpEntry>(
    `SELECT 'SPONSORSHIP'::text AS kind,
            b.seva_type AS reference,
            REPLACE(b.seva_type, '_', ' ') AS "serviceName",
            b.service_date::text AS "scheduledLabel",
            f.family_display_name AS "sankalpNames",
            f.gotra AS gotra,
            'AT_TEMPLE'::text AS "locationMode",
            'CONFIRMED'::text AS status
     FROM sponsorship_date_bookings b
     JOIN families f ON f.id = b.family_id
     ORDER BY b.service_date DESC
     LIMIT 15`
  );
  const bookings = await queryRows<PriestSankalpEntry>(
    `SELECT 'PUJA_BOOKING'::text AS kind,
            pb.booking_ref AS reference,
            COALESCE(en.translated_text, ps.slug) AS "serviceName",
            pb.requested_start_at::text AS "scheduledLabel",
            pb.sankalp_names AS "sankalpNames",
            pb.gotra AS gotra,
            pb.location_mode AS "locationMode",
            pb.status AS status
     FROM puja_bookings pb
     JOIN puja_services ps ON ps.id = pb.puja_service_id
     LEFT JOIN entity_translations en ON en.entity_type = 'puja_service' AND en.entity_id = ps.id AND en.field_name = 'name' AND en.locale_code = 'en'
     ORDER BY pb.created_at DESC
     LIMIT 15`
  );
  return [...bookings, ...sponsorships];
}

export async function insertTickerMessage(input: {
  badgeType: string;
  linkPath: string;
  textEn: string;
  textHi: string;
}): Promise<{ id: string }> {
  return withTransaction(async (client) => {
    const ins = await client.query<{ id: string }>(
      `INSERT INTO ticker_announcements (badge_type, link_path, priority, starts_at, is_active)
       VALUES ($1, $2, 120, now(), TRUE)
       RETURNING id`,
      [input.badgeType, input.linkPath]
    );
    const tid = ins.rows[0].id;
    await client.query(
      `INSERT INTO entity_translations (entity_type, entity_id, locale_code, field_name, translated_text, is_human_verified)
       VALUES ('ticker', $1, 'en', 'text', $2, TRUE), ('ticker', $1, 'hi', 'text', $3, TRUE)`,
      [tid, input.textEn, input.textHi || input.textEn]
    );
    return { id: tid };
  });
}

export async function publishSpotlightFromCandidateTx(input: {
  familyId: string;
  category: "PATRON_PILLAR" | "COMMUNITY_SEVA_CHAMPION";
  approvedByUserId: string;
}): Promise<void> {
  await withTransaction(async (client) => {
    const fam = await client.query<{
      family_display_name: string;
      patron_id: string | null;
      lifetime_donated_cents: string;
      current_month_donated_cents: string;
      current_month_volunteer_hours: string;
      current_month_goods_count: number;
      active_recurring_streak_months: number;
    }>(
      `SELECT v.family_display_name, pp.id AS patron_id,
              v.lifetime_donated_cents::text, v.current_month_donated_cents::text,
              v.current_month_volunteer_hours::text, v.current_month_goods_count,
              v.active_recurring_streak_months
       FROM v_family_giving_360 v
       LEFT JOIN patron_profiles pp ON pp.family_id = v.family_id
       WHERE v.family_id = $1 LIMIT 1`,
      [input.familyId]
    );
    const f = fam.rows[0];
    if (!f) throw new NotFoundError("Candidate family not found.");

    const metrics = {
      lifetime_usd: Math.round(Number(f.lifetime_donated_cents) / 100),
      month_usd: Math.round(Number(f.current_month_donated_cents) / 100),
      volunteer_hours: Number(f.current_month_volunteer_hours),
      goods_sets_fulfilled: f.current_month_goods_count,
      streak_months: f.active_recurring_streak_months,
      story: "Published via Board Trustee Spotlight Engine.",
    };

    await client.query(
      `INSERT INTO seva_spotlights
        (spotlight_month, spotlight_category, family_id, patron_profile_id, display_name, metrics_snapshot_json, is_auto_selected, approved_by_user_id, published_at)
       VALUES (date_trunc('month', now())::date, $1, $2, $3, $4, $5::jsonb, TRUE, $6, now())
       ON CONFLICT (spotlight_month, spotlight_category)
       DO UPDATE SET family_id = EXCLUDED.family_id, patron_profile_id = EXCLUDED.patron_profile_id,
                     display_name = EXCLUDED.display_name, metrics_snapshot_json = EXCLUDED.metrics_snapshot_json,
                     approved_by_user_id = EXCLUDED.approved_by_user_id, published_at = now()`,
      [input.category, input.familyId, f.patron_id, f.family_display_name, JSON.stringify(metrics), input.approvedByUserId]
    );
  });
}

export async function getPortalFamilySummary(familyId: string): Promise<PortalFamilySummary | null> {
  const row = await queryOne<{
    family_id: string;
    family_display_name: string;
    gotra: string | null;
    nakshatra: string | null;
    lifetime_donated_cents: string;
    patron_slug: string | null;
  }>(
    `SELECT f.id AS family_id, f.family_display_name, f.gotra, f.nakshatra,
            COALESCE(v.lifetime_donated_cents, 0)::text AS lifetime_donated_cents,
            pp.slug AS patron_slug
     FROM families f
     LEFT JOIN v_family_giving_360 v ON v.family_id = f.id
     LEFT JOIN patron_profiles pp ON pp.family_id = f.id AND pp.approval_status = 'PUBLISHED'
     WHERE f.id = $1 LIMIT 1`,
    [familyId]
  );
  if (!row) return null;

  const tithis = await queryRows<PortalFamilySummary["tithis"][number]>(
    `SELECT id, honoree_name, occasion_type, hindu_month, paksha, tithi_number, next_gregorian_date::text
     FROM family_tithis WHERE family_id = $1 ORDER BY next_gregorian_date ASC NULLS LAST`,
    [familyId]
  );
  const receipts = await queryRows<PortalFamilySummary["receipts"][number]>(
    `SELECT receipt_number, receipt_kind, tax_year, gross_amount_cents::int AS gross_amount_cents,
            in_kind_items_description, issued_at::text
     FROM tax_receipts WHERE family_id = $1 ORDER BY issued_at DESC`,
    [familyId]
  );
  const pledges = await queryRows<PortalFamilySummary["pledges"][number]>(
    `SELECT np.signup_id, np.pledge_status, np.agreed_due_date::text,
            COALESCE(en.translated_text, n.slug) AS need_name, s.set_number
     FROM need_pledges np
     JOIN temple_need_sets s ON s.id = np.need_set_id
     JOIN temple_needs n ON n.id = s.need_id
     LEFT JOIN entity_translations en ON en.entity_type = 'temple_need' AND en.entity_id = n.id AND en.field_name = 'name' AND en.locale_code = 'en'
     WHERE np.family_id = $1 ORDER BY np.created_at DESC`,
    [familyId]
  );

  return {
    familyId: row.family_id,
    familyDisplayName: row.family_display_name,
    gotra: row.gotra,
    nakshatra: row.nakshatra,
    lifetimeDonatedCents: Number(row.lifetime_donated_cents),
    patronSlug: row.patron_slug,
    tithis,
    receipts,
    pledges,
  };
}
