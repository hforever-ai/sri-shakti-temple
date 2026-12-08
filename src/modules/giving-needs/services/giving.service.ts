import crypto from "node:crypto";
import QRCode from "qrcode";
import { z } from "zod";
import appConfig from "@config/app_config.json";
import { ValidationError } from "@/lib/errors";
import type { SupportedLocale } from "@/lib/i18n";
import type {
  Bucket1DonationResult,
  Bucket2PledgeConfirmation,
} from "../models/giving.model";
import {
  executeBucket2PledgeTx,
  executeDonationOrNeedPaymentTx,
  listDonationTiers,
  listFundsWithProgress,
  listNeedsWithSets,
  listUpcomingSponsorshipBookings,
} from "../repositories/giving.repository";

const bucket2PledgeSchema = z.object({
  needSetId: z.string().uuid(),
  donorName: z.string().trim().min(2).max(120),
  donorPhone: z.string().trim().min(7).max(24),
  donorEmail: z.string().trim().email(),
  preferredDropoffWindow: z.string().trim().max(100).optional().nullable(),
  agreedDueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isAnonymous: z.boolean().default(false),
});

const donationCheckoutSchema = z.object({
  amountCents: z.coerce.number().int().min(100).max(50000000),
  donorName: z.string().trim().min(2).max(120),
  donorEmail: z.string().trim().email(),
  fundSlug: z.string().min(2).max(80).default("general-mandir"),
  paymentMethod: z.enum(["STRIPE_CARD", "APPLE_GOOGLE_PAY", "ZELLE", "ZEFFY", "CHECK", "DEMO_SIMULATED"]).default("DEMO_SIMULATED"),
  sankalpForName: z.string().trim().max(160).optional().nullable(),
  sankalpGotra: z.string().trim().max(80).optional().nullable(),
  isAnonymous: z.boolean().default(false),
  needSetId: z.string().uuid().optional().nullable(),
  sevaType: z.enum(["DAILY_CHANDI_PATH", "DAILY_FLOWER_SHRINGAR", "MONTHLY_AKHANDA_JYOTI", "SUNDAY_ANNADANAM_SHARE", "SUNDAY_ANNADANAM_FULL"]).optional().nullable(),
  sevaDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  attributedPatronSlug: z.string().trim().max(80).optional().nullable(),
});

export async function getTempleNeedsBoard(
  locale: SupportedLocale,
  options?: { urgentOnly?: boolean; bucketFilter?: string; categoryFilter?: string }
) {
  return listNeedsWithSets(locale, options);
}

export async function getGivingAndSponsorshipData(locale: SupportedLocale) {
  const [tiers, funds, bookings] = await Promise.all([
    listDonationTiers(locale),
    listFundsWithProgress(locale),
    listUpcomingSponsorshipBookings(),
  ]);
  return { tiers, funds, bookings };
}

export function generateShortSignupId(): string {
  const num = crypto.randomInt(2000, 9999);
  return `SST-${num}`;
}

export async function createBucket2Pledge(rawInput: unknown): Promise<Bucket2PledgeConfirmation> {
  const parsed = bucket2PledgeSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid pledge details.");
  }
  const d = parsed.data;
  const signupId = generateShortSignupId();
  const res = await executeBucket2PledgeTx({
    needSetId: d.needSetId,
    donorName: d.donorName,
    donorPhone: d.donorPhone,
    donorEmail: d.donorEmail,
    preferredDropoffWindow: d.preferredDropoffWindow ?? null,
    agreedDueDate: d.agreedDueDate,
    isAnonymous: d.isAnonymous,
    signupId,
  });

  const qrSvgDataUrl = await QRCode.toDataURL(
    JSON.stringify({
      type: "SRI_SHAKTI_NEED_DROP",
      signupId: res.signupId,
      due: res.agreedDueDate,
    }),
    { width: 220, margin: 1 }
  );

  return {
    signupId: res.signupId,
    pledgeId: res.pledgeId,
    needName: res.needName,
    setNumber: res.setNumber,
    quantityInSet: res.quantityInSet,
    unitName: res.unitName,
    agreedDueDate: res.agreedDueDate,
    qrSvgDataUrl,
  };
}

export async function processDonationOrNeedPayment(rawInput: unknown): Promise<Bucket1DonationResult> {
  const parsed = donationCheckoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid donation payload.");
  }
  const d = parsed.data;
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  const donationRef = `SST-DON-${new Date().getUTCFullYear()}-${token}`;
  const receiptNumber = `IRS-${new Date().getUTCFullYear()}-${token}`;
  const idempotencyKey = `web:${crypto.randomUUID()}`;

  return executeDonationOrNeedPaymentTx({
    amountCents: d.amountCents,
    donorName: d.donorName,
    donorEmail: d.donorEmail,
    fundSlug: d.needSetId ? "temple-needs" : d.fundSlug,
    paymentMethod: d.paymentMethod,
    sankalpForName: d.sankalpForName ?? null,
    sankalpGotra: d.sankalpGotra ?? null,
    isAnonymous: d.isAnonymous,
    needSetId: d.needSetId ?? null,
    sevaType: d.sevaType ?? null,
    sevaDate: d.sevaDate ?? null,
    attributedPatronSlug: d.attributedPatronSlug ?? null,
    donationRef,
    receiptNumber,
    idempotencyKey,
    patronThresholdCents: appConfig.patronUnlockThresholdCents,
  });
}
