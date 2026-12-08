import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPool, queryOne, queryRows } from "@/lib/db";
import { markPledgeReceivedTx } from "@/modules/admin-ops/repositories/admin.repository";
import { createBucket2Pledge } from "@/modules/giving-needs/services/giving.service";
import { listDonorOfMonthCandidates } from "@/modules/patrons-spotlight/repositories/patrons.repository";
import { insertFacilityBooking } from "@/modules/worship-pujas/repositories/worship.repository";
import { submitFacilityBooking } from "@/modules/worship-pujas/services/worship.service";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].trim();
      }
    }
  }
}

beforeAll(() => {
  loadEnvLocal();
});

afterAll(async () => {
  await getPool().end();
});

describe("Sri Shakti Temple PostgreSQL & Business Logic Suite", () => {
  it("test_given_seeded_postgres_when_querying_core_counts_then_52_tables_and_all_14_shrines_exist", async () => {
    const tableRow = await queryOne<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
    );
    expect(Number(tableRow?.cnt)).toBe(52);

    const deityRow = await queryOne<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM deities WHERE is_active = TRUE`);
    expect(Number(deityRow?.cnt)).toBe(14);

    const needRow = await queryOne<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM temple_needs WHERE is_active = TRUE`);
    expect(Number(needRow?.cnt)).toBeGreaterThanOrEqual(12);
  });

  it("test_given_open_bucket2_handwash_set_when_devotee_pledges_and_sevak_checks_in_then_status_flips_amber_to_green_with_null_amount_irs_ack", async () => {
    const openSet = await queryOne<{ id: string }>(
      `SELECT s.id FROM temple_need_sets s
       JOIN temple_needs n ON n.id = s.need_id
       WHERE n.slug = 'liquid-handwash-soap-36' AND s.status = 'OPEN'
       ORDER BY s.set_number ASC LIMIT 1`
    );
    expect(openSet).not.toBeNull();
    const setId = openSet!.id;

    try {
      const pledge = await createBucket2Pledge({
        needSetId: setId,
        donorName: "Test Devotee Vitest",
        donorPhone: "+14695550999",
        donorEmail: "vitest.devotee@example.com",
        preferredDropoffWindow: "Sunday Morning",
        agreedDueDate: "2026-12-28",
        isAnonymous: false,
      });

      expect(pledge.signupId).toMatch(/^SST-\d{4}$/);

      const afterPledge = await queryOne<{ status: string }>(`SELECT status FROM temple_need_sets WHERE id = $1`, [setId]);
      expect(afterPledge?.status).toBe("PLEDGED");

      const sevak = await queryOne<{ id: string }>(`SELECT id FROM users WHERE email = 'sevak@srishaktitemple.org' LIMIT 1`);
      expect(sevak).not.toBeNull();

      const checkin = await markPledgeReceivedTx({
        signupId: pledge.signupId,
        verifiedByUserId: sevak!.id,
        receiptNumber: `IRS-IK-TEST-${pledge.signupId}`,
      });
      expect(checkin.signupId).toBe(pledge.signupId);

      const afterCheckin = await queryOne<{ status: string }>(`SELECT status FROM temple_need_sets WHERE id = $1`, [setId]);
      expect(afterCheckin?.status).toBe("FULFILLED");

      const receipt = await queryOne<{ receipt_kind: string; gross_amount_cents: number | null; in_kind_items_description: string | null }>(
        `SELECT receipt_kind, gross_amount_cents, in_kind_items_description FROM tax_receipts WHERE receipt_number = $1`,
        [`IRS-IK-TEST-${pledge.signupId}`]
      );
      expect(receipt?.receipt_kind).toBe("IN_KIND_GOODS_ACK");
      expect(receipt?.gross_amount_cents).toBeNull();
      expect(receipt?.in_kind_items_description).toContain(pledge.signupId);
    } finally {
      // Restore seeded set & clean temporary test rows cleanly
      await queryRows(`DELETE FROM tax_receipts WHERE receipt_number LIKE 'IRS-IK-TEST-%'`);
      await queryRows(`DELETE FROM need_pledges WHERE donor_email = 'vitest.devotee@example.com'`);
      await queryRows(`DELETE FROM families WHERE primary_user_id IN (SELECT id FROM users WHERE email = 'vitest.devotee@example.com')`);
      await queryRows(`DELETE FROM users WHERE email = 'vitest.devotee@example.com'`);
      await queryRows(`UPDATE temple_need_sets SET status = 'OPEN' WHERE id = $1`, [setId]);
    }
  });

  it("test_given_patron_and_cooldown_rules_when_querying_v_donor_of_month_candidates_then_recent_winners_excluded_and_eligible_ranked", async () => {
    const candidates = await listDonorOfMonthCandidates();
    expect(candidates.length).toBeGreaterThanOrEqual(1);
    const names = candidates.map((c) => c.family_display_name);
    expect(names).toContain("Patel Parivar");
    // Cooldown excludes Sharma & Verma won on 2026-12-01
    expect(names).not.toContain("Sharma Parivar (Carrollton)");
  });

  it("test_given_overlapping_hall_window_when_inserting_second_confirmed_booking_then_btree_gist_rejects_conflict", async () => {
    const space = await queryOne<{ id: string }>(`SELECT id FROM facility_spaces WHERE slug = 'main-prayer-hall' LIMIT 1`);
    expect(space).not.toBeNull();

    const first = await insertFacilityBooking({
      spaceId: space!.id,
      eventTitle: "Vitest Facility Lock Check",
      startsAt: "2027-06-15T15:00:00Z",
      endsAt: "2027-06-15T19:00:00Z",
      expectedGuests: 80,
      contactName: "Test Lead",
      contactPhone: "+14695550888",
      status: "CONFIRMED",
    });

    try {
      await expect(
        submitFacilityBooking({
          spaceId: space!.id,
          eventTitle: "Vitest Overlapping Hall Booking",
          startsAt: "2027-06-15T17:00:00Z",
          endsAt: "2027-06-15T20:00:00Z",
          expectedGuests: 50,
          contactName: "Second Lead",
          contactPhone: "+14695550777",
        })
      ).rejects.toThrow();
    } finally {
      await queryRows(`DELETE FROM facility_bookings WHERE id = $1`, [first.id]);
    }
  });
});
