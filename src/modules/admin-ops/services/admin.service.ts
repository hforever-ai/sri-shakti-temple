import crypto from "node:crypto";
import { z } from "zod";
import { createAuthSession, verifyPasswordPbkdf2 } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { AuthenticationError, ValidationError } from "@/lib/errors";
import { listDonorOfMonthCandidates } from "@/modules/patrons-spotlight/repositories/patrons.repository";
import {
  findUserForLogin,
  getPortalFamilySummary,
  insertTickerMessage,
  listPledgesForSevakDesk,
  listPriestSankalpSheet,
  markPledgeReceivedTx,
  publishSpotlightFromCandidateTx,
} from "../repositories/admin.repository";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(120),
});

const checkinSchema = z.object({
  signupId: z.string().trim().min(4).max(24),
});

const tickerCreateSchema = z.object({
  badgeType: z.enum(["STATUS", "FESTIVAL", "YAJMAN", "URGENT_NEED", "ALERT"]),
  linkPath: z.string().trim().min(1).max(120),
  textEn: z.string().trim().min(5).max(200),
  textHi: z.string().trim().max(200).optional().default(""),
});

const spotlightApproveSchema = z.object({
  familyId: z.string().uuid(),
  category: z.enum(["PATRON_PILLAR", "COMMUNITY_SEVA_CHAMPION"]),
});

const familyTithiSchema = z.object({
  familyId: z.string().uuid(),
  honoreeName: z.string().trim().min(2).max(120),
  occasionType: z.enum(["BIRTHDAY", "ANNIVERSARY", "SHRADDH", "SANKALP"]),
  hinduMonth: z.string().trim().min(2).max(40),
  paksha: z.enum(["SHUKLA", "KRISHNA"]),
  tithiNumber: z.coerce.number().int().min(1).max(15),
});

export async function authenticateUserWithPassword(
  rawInput: unknown,
  userAgent: string | null,
  ipAddress: string | null
) {
  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Valid email and password required.");
  }
  const user = await findUserForLogin(parsed.data.email);
  if (!user || !user.password_hash || !verifyPasswordPbkdf2(parsed.data.password, user.password_hash)) {
    throw new AuthenticationError("Invalid email or password.");
  }
  const session = await createAuthSession(user.id, userAgent, ipAddress);
  return { userId: user.id, fullName: user.full_name, ...session };
}

export async function getAdminWorkspaceData() {
  const [pledges, candidates, sankalpSheet] = await Promise.all([
    listPledgesForSevakDesk(),
    listDonorOfMonthCandidates(),
    listPriestSankalpSheet(),
  ]);
  return { pledges, candidates, sankalpSheet };
}

export async function processSevakCheckin(rawInput: unknown, staffUserId: string) {
  const parsed = checkinSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Enter a valid Signup ID such as SST-1042.");
  }
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  const receiptNumber = `IRS-IK-${parsed.data.signupId.toUpperCase()}-${suffix}`;
  return markPledgeReceivedTx({
    signupId: parsed.data.signupId.toUpperCase(),
    verifiedByUserId: staffUserId,
    receiptNumber,
  });
}

export async function publishAdminTicker(rawInput: unknown) {
  const parsed = tickerCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid ticker payload.");
  }
  return insertTickerMessage(parsed.data);
}

export async function approveAdminSpotlight(rawInput: unknown, approverUserId: string) {
  const parsed = spotlightApproveSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Invalid spotlight candidate payload.");
  }
  await publishSpotlightFromCandidateTx({
    familyId: parsed.data.familyId,
    category: parsed.data.category,
    approvedByUserId: approverUserId,
  });
}

export async function getDevoteePortalData(familyId: string) {
  return getPortalFamilySummary(familyId);
}

export async function addFamilyTithiReminder(rawInput: unknown) {
  const parsed = familyTithiSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid Tithi input.");
  }
  const d = parsed.data;
  const row = await queryOne<{ id: string }>(
    `INSERT INTO family_tithis (family_id, honoree_name, occasion_type, hindu_month, paksha, tithi_number)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [d.familyId, d.honoreeName, d.occasionType, d.hinduMonth, d.paksha, d.tithiNumber]
  );
  return row;
}
