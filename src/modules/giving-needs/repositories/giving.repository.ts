import type { PoolClient } from "pg";
import { queryRows, withTransaction } from "@/lib/db";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import type { SupportedLocale } from "@/lib/i18n";
import type {
  DonationTierItem,
  FundItem,
  SponsorshipBookingItem,
  TempleNeedSetRow,
  TempleNeedWithSets,
} from "../models/giving.model";

async function ensureFamilyForDonor(
  client: PoolClient,
  input: { email: string; phone: string | null; fullName: string; gotra: string | null }
): Promise<string> {
  const existingFam = await client.query<{ id: string }>(
    `SELECT f.id
     FROM families f
     JOIN users u ON u.id = f.primary_user_id
     WHERE LOWER(u.email) = LOWER($1)
     LIMIT 1`,
    [input.email]
  );
  if (existingFam.rows[0]) {
    return existingFam.rows[0].id;
  }

  const existingUser = await client.query<{ id: string }>(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [input.email]
  );
  let userId = existingUser.rows[0]?.id;
  if (!userId) {
    const newUser = await client.query<{ id: string }>(
      `INSERT INTO users (email, phone_e164, full_name, preferred_locale, reading_profile)
       VALUES ($1, $2, $3, 'en', 'standard')
       RETURNING id`,
      [input.email, input.phone, input.fullName]
    );
    userId = newUser.rows[0].id;
  }

  const newFam = await client.query<{ id: string }>(
    `INSERT INTO families (primary_user_id, family_display_name, gotra, city, state_code)
     VALUES ($1, $2, $3, 'Carrollton', 'TX')
     RETURNING id`,
    [userId, input.fullName, input.gotra]
  );
  return newFam.rows[0].id;
}

export async function listNeedsWithSets(
  locale: SupportedLocale,
  options?: { urgentOnly?: boolean; bucketFilter?: string; categoryFilter?: string }
): Promise<TempleNeedWithSets[]> {
  const filters: string[] = ["n.is_active = TRUE"];
  const params: unknown[] = [locale];
  if (options?.urgentOnly) filters.push("n.is_urgent_homepage = TRUE");
  if (options?.bucketFilter && options.bucketFilter !== "ALL") {
    params.push(options.bucketFilter);
    filters.push(`n.bucket_type = $${params.length}`);
  }
  if (options?.categoryFilter && options.categoryFilter !== "ALL") {
    params.push(options.categoryFilter);
    filters.push(`n.category = $${params.length}`);
  }

  const needsRows = await queryRows<{
    id: string;
    slug: string;
    bucket_type: TempleNeedWithSets["bucket_type"];
    category: string;
    total_sets_count: number;
    unit_name: string;
    image_url: string;
    is_urgent_homepage: boolean;
    priority_rank: number;
    name: string;
    description: string;
  }>(
    `SELECT n.id, n.slug, n.bucket_type, n.category, n.total_sets_count, n.unit_name,
            COALESCE(n.image_url, '/assets/sacred/marble_lotus.jpg') AS image_url,
            n.is_urgent_homepage, n.priority_rank,
            COALESCE(et_n.translated_text, en_n.translated_text, n.slug) AS name,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description
     FROM temple_needs n
     LEFT JOIN entity_translations et_n ON et_n.entity_type = 'temple_need' AND et_n.entity_id = n.id AND et_n.field_name = 'name' AND et_n.locale_code = $1
     LEFT JOIN entity_translations en_n ON en_n.entity_type = 'temple_need' AND en_n.entity_id = n.id AND en_n.field_name = 'name' AND en_n.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'temple_need' AND et_d.entity_id = n.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'temple_need' AND en_d.entity_id = n.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE ${filters.join(" AND ")}
     ORDER BY n.priority_rank ASC, n.created_at ASC`,
    params
  );

  if (needsRows.length === 0) return [];
  const needIds = needsRows.map((n) => n.id);
  const setRows = await queryRows<TempleNeedSetRow>(
    `SELECT s.id,
            s.need_id,
            s.set_number,
            s.quantity_in_set,
            s.equivalent_amount_cents::int AS equivalent_amount_cents,
            s.due_date::text,
            s.status,
            np.signup_id AS pledge_signup_id,
            CASE WHEN np.is_anonymous THEN 'Anonymous Devotee' ELSE np.donor_name END AS pledge_donor_display,
            np.agreed_due_date::text AS pledge_due_date
     FROM temple_need_sets s
     LEFT JOIN need_pledges np ON np.need_set_id = s.id AND np.pledge_status IN ('PLEDGED', 'FULFILLED')
     WHERE s.need_id = ANY($1::uuid[])
     ORDER BY s.set_number ASC`,
    [needIds]
  );

  const byNeed = new Map<string, TempleNeedSetRow[]>();
  for (const s of setRows) {
    const arr = byNeed.get(s.need_id) ?? [];
    arr.push(s);
    byNeed.set(s.need_id, arr);
  }

  return needsRows.map((n) => {
    const sets = byNeed.get(n.id) ?? [];
    return {
      ...n,
      sets,
      fulfilledCount: sets.filter((s) => s.status === "FULFILLED").length,
      pledgedCount: sets.filter((s) => s.status === "PLEDGED").length,
      openCount: sets.filter((s) => s.status === "OPEN").length,
    };
  });
}

export async function listDonationTiers(locale: SupportedLocale): Promise<DonationTierItem[]> {
  return queryRows<DonationTierItem>(
    `SELECT t.id, t.slug, t.tier_group, t.amount_cents::int AS amount_cents,
            t.billing_interval, t.plaque_max_names, t.plaque_max_chars,
            COALESCE(et.translated_text, en.translated_text, t.slug) AS name
     FROM donation_tiers t
     LEFT JOIN entity_translations et ON et.entity_type = 'donation_tier' AND et.entity_id = t.id AND et.field_name = 'name' AND et.locale_code = $1
     LEFT JOIN entity_translations en ON en.entity_type = 'donation_tier' AND en.entity_id = t.id AND en.field_name = 'name' AND en.locale_code = 'en'
     WHERE t.is_active = TRUE
     ORDER BY t.sort_order ASC`,
    [locale]
  );
}

export async function listFundsWithProgress(locale: SupportedLocale): Promise<FundItem[]> {
  return queryRows<FundItem>(
    `SELECT f.id, f.slug,
            COALESCE(f.target_amount_cents, 0)::int AS target_amount_cents,
            COALESCE(et_n.translated_text, en_n.translated_text, f.slug) AS name,
            COALESCE(et_d.translated_text, en_d.translated_text, '') AS description,
            COALESCE((SELECT SUM(d.amount_cents)::int FROM donations d WHERE d.fund_id = f.id AND d.payment_status = 'SUCCEEDED'), 0) AS raised_cents
     FROM funds f
     LEFT JOIN entity_translations et_n ON et_n.entity_type = 'fund' AND et_n.entity_id = f.id AND et_n.field_name = 'name' AND et_n.locale_code = $1
     LEFT JOIN entity_translations en_n ON en_n.entity_type = 'fund' AND en_n.entity_id = f.id AND en_n.field_name = 'name' AND en_n.locale_code = 'en'
     LEFT JOIN entity_translations et_d ON et_d.entity_type = 'fund' AND et_d.entity_id = f.id AND et_d.field_name = 'description' AND et_d.locale_code = $1
     LEFT JOIN entity_translations en_d ON en_d.entity_type = 'fund' AND en_d.entity_id = f.id AND en_d.field_name = 'description' AND en_d.locale_code = 'en'
     WHERE f.is_active = TRUE
     ORDER BY f.sort_order ASC`,
    [locale]
  );
}

export async function listUpcomingSponsorshipBookings(): Promise<SponsorshipBookingItem[]> {
  return queryRows<SponsorshipBookingItem>(
    `SELECT b.id, b.seva_type, b.service_date::text,
            CASE WHEN b.is_public_acknowledgment THEN f.family_display_name ELSE 'Devotee Parivar' END AS family_display_name,
            b.sankalp_occasion
     FROM sponsorship_date_bookings b
     JOIN families f ON f.id = b.family_id
     ORDER BY b.service_date DESC
     LIMIT 12`
  );
}

export async function executeBucket2PledgeTx(input: {
  needSetId: string;
  donorName: string;
  donorPhone: string;
  donorEmail: string;
  preferredDropoffWindow: string | null;
  agreedDueDate: string;
  isAnonymous: boolean;
  signupId: string;
}): Promise<{
  pledgeId: string;
  signupId: string;
  needName: string;
  setNumber: number;
  quantityInSet: number;
  unitName: string;
  agreedDueDate: string;
}> {
  return withTransaction(async (client) => {
    const locked = await client.query<{
      id: string;
      status: string;
      set_number: number;
      quantity_in_set: number;
      unit_name: string;
      bucket_type: string;
      need_name: string;
    }>(
      `SELECT s.id, s.status, s.set_number, s.quantity_in_set, n.unit_name, n.bucket_type,
              COALESCE(en.translated_text, n.slug) AS need_name
       FROM temple_need_sets s
       JOIN temple_needs n ON n.id = s.need_id
       LEFT JOIN entity_translations en ON en.entity_type = 'temple_need' AND en.entity_id = n.id AND en.field_name = 'name' AND en.locale_code = 'en'
       WHERE s.id = $1
       FOR UPDATE OF s`,
      [input.needSetId]
    );
    const setRow = locked.rows[0];
    if (!setRow) {
      throw new NotFoundError("Selected temple need set was not found.");
    }
    if (setRow.status !== "OPEN") {
      throw new ConflictError("This set has already been pledged or fulfilled by another devotee.");
    }

    const familyId = await ensureFamilyForDonor(client, {
      email: input.donorEmail,
      phone: input.donorPhone,
      fullName: input.donorName,
      gotra: null,
    });

    await client.query(`UPDATE temple_need_sets SET status = 'PLEDGED' WHERE id = $1`, [input.needSetId]);
    const ins = await client.query<{ id: string }>(
      `INSERT INTO need_pledges
        (signup_id, need_set_id, family_id, donor_name, donor_phone, donor_email, preferred_dropoff_window, agreed_due_date, pledge_status, is_anonymous)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date, 'PLEDGED', $9)
       RETURNING id`,
      [
        input.signupId,
        input.needSetId,
        familyId,
        input.donorName,
        input.donorPhone,
        input.donorEmail,
        input.preferredDropoffWindow,
        input.agreedDueDate,
        input.isAnonymous,
      ]
    );
    return {
      pledgeId: ins.rows[0].id,
      signupId: input.signupId,
      needName: setRow.need_name,
      setNumber: setRow.set_number,
      quantityInSet: setRow.quantity_in_set,
      unitName: setRow.unit_name,
      agreedDueDate: input.agreedDueDate,
    };
  });
}

export async function executeDonationOrNeedPaymentTx(input: {
  amountCents: number;
  donorName: string;
  donorEmail: string;
  fundSlug: string;
  paymentMethod: string;
  sankalpForName: string | null;
  sankalpGotra: string | null;
  isAnonymous: boolean;
  needSetId?: string | null;
  sevaType?: string | null;
  sevaDate?: string | null;
  attributedPatronSlug?: string | null;
  donationRef: string;
  receiptNumber: string;
  idempotencyKey: string;
  patronThresholdCents: number;
}): Promise<{
  donationId: string;
  donationRef: string;
  receiptNumber: string;
  amountCents: number;
  patronUnlockedSlug: string | null;
}> {
  return withTransaction(async (client) => {
    const fundRes = await client.query<{ id: string }>(`SELECT id FROM funds WHERE slug = $1 LIMIT 1`, [
      input.fundSlug,
    ]);
    const fundId = fundRes.rows[0]?.id;
    if (!fundId) {
      throw new ValidationError(`Invalid fund slug: ${input.fundSlug}`);
    }

    if (input.needSetId) {
      const setRes = await client.query<{ status: string; equivalent_amount_cents: number | null }>(
        `SELECT status, equivalent_amount_cents::int AS equivalent_amount_cents
         FROM temple_need_sets WHERE id = $1 FOR UPDATE`,
        [input.needSetId]
      );
      const row = setRes.rows[0];
      if (!row) throw new NotFoundError("Need set not found.");
      if (row.status === "FULFILLED") {
        throw new ConflictError("This Temple Need set is already fulfilled.");
      }
      if (row.equivalent_amount_cents && input.amountCents < row.equivalent_amount_cents) {
        throw new ValidationError("Amount is below required set dollar equivalent.");
      }
    }

    let attrPatronId: string | null = null;
    if (input.attributedPatronSlug) {
      const pp = await client.query<{ id: string }>(
        `SELECT id FROM patron_profiles WHERE slug = $1 LIMIT 1`,
        [input.attributedPatronSlug]
      );
      attrPatronId = pp.rows[0]?.id ?? null;
    }

    const familyId = await ensureFamilyForDonor(client, {
      email: input.donorEmail,
      phone: null,
      fullName: input.donorName,
      gotra: input.sankalpGotra,
    });

    const donRes = await client.query<{ id: string }>(
      `INSERT INTO donations
        (donation_ref, family_id, fund_id, attributed_patron_profile_id, amount_cents, currency, payment_method, idempotency_key, sankalp_for_name, sankalp_gotra, plaque_display_name, is_anonymous, payment_status, donated_at)
       VALUES ($1, $2, $3, $4, $5, 'USD', $6, $7, $8, $9, $10, $11, 'SUCCEEDED', now())
       RETURNING id`,
      [
        input.donationRef,
        familyId,
        fundId,
        attrPatronId,
        input.amountCents,
        input.paymentMethod,
        input.idempotencyKey,
        input.sankalpForName ?? input.donorName,
        input.sankalpGotra,
        input.isAnonymous ? "Anonymous Devotee" : input.donorName.slice(0, 64),
        input.isAnonymous,
      ]
    );
    const donationId = donRes.rows[0].id;

    if (input.needSetId) {
      await client.query(`UPDATE temple_need_sets SET status = 'FULFILLED' WHERE id = $1`, [input.needSetId]);
      await client.query(
        `INSERT INTO need_pledges
          (signup_id, need_set_id, family_id, donor_name, donor_phone, donor_email, agreed_due_date, pledge_status, donation_id, attributed_patron_profile_id, received_at, is_anonymous)
         VALUES ($1, $2, $3, $4, 'online', $5, CURRENT_DATE, 'FULFILLED', $6, $7, now(), $8)`,
        [
          input.donationRef,
          input.needSetId,
          familyId,
          input.donorName,
          input.donorEmail,
          donationId,
          attrPatronId,
          input.isAnonymous,
        ]
      );
    }

    if (input.sevaType && input.sevaDate) {
      await client.query(
        `INSERT INTO sponsorship_date_bookings (seva_type, service_date, family_id, donation_id, sankalp_occasion, is_public_acknowledgment)
         VALUES ($1, $2::date, $3, $4, $5, $6)`,
        [input.sevaType, input.sevaDate, familyId, donationId, input.sankalpForName, !input.isAnonymous]
      );
    }

    await client.query(
      `INSERT INTO tax_receipts
        (receipt_number, family_id, donation_id, receipt_kind, tax_year, gross_amount_cents, quid_pro_quo_benefit_cents)
       VALUES ($1, $2, $3, 'CASH_SINGLE', EXTRACT(YEAR FROM now())::int, $4, 0)`,
      [input.receiptNumber, familyId, donationId, input.amountCents]
    );

    // Check $1,000+ Patron auto-unlock
    let patronUnlockedSlug: string | null = null;
    const sumRes = await client.query<{ lifetime_cents: string }>(
      `SELECT COALESCE(SUM(amount_cents), 0)::text AS lifetime_cents
       FROM donations WHERE family_id = $1 AND payment_status = 'SUCCEEDED'`,
      [familyId]
    );
    const lifetimeCents = Number(sumRes.rows[0]?.lifetime_cents ?? "0");
    if (lifetimeCents >= input.patronThresholdCents) {
      const existingPatron = await client.query<{ slug: string }>(
        `SELECT slug FROM patron_profiles WHERE family_id = $1 LIMIT 1`,
        [familyId]
      );
      if (existingPatron.rows[0]) {
        patronUnlockedSlug = existingPatron.rows[0].slug;
      } else {
        const tierCode =
          lifetimeCents >= 2500100
            ? "MAIN_FOUNDER_25001"
            : lifetimeCents >= 1100100
            ? "AAJIVAN_11001"
            : lifetimeCents >= 510100
            ? "SHAKTI_STAMBH_5101"
            : "SANRAKSHAK_1101";
        const baseSlug = input.donorName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
          .slice(0, 32);
        const slug = `${baseSlug || "patron"}-${input.donationRef.slice(-4).toLowerCase()}`;
        await client.query(
          `INSERT INTO patron_profiles
            (family_id, slug, tier_code, display_title, honoree_dedication, is_anonymous, qr_wall_code, approval_status, published_at)
           VALUES ($1, $2, $3, $4, 'Dedicated to Sri Shakti Temple Carrollton Parivar', $5, $6, 'PUBLISHED', now())`,
          [familyId, slug, tierCode, input.donorName, input.isAnonymous, `QR-${slug.toUpperCase()}`]
        );
        patronUnlockedSlug = slug;
      }
    }

    return {
      donationId,
      donationRef: input.donationRef,
      receiptNumber: input.receiptNumber,
      amountCents: input.amountCents,
      patronUnlockedSlug,
    };
  });
}
