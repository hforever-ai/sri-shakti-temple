export type NeedBucketType = "BUCKET_1_MONEY" | "BUCKET_2_GOODS";
export type NeedSetStatus = "OPEN" | "PLEDGED" | "FULFILLED";

export interface TempleNeedSetRow {
  id: string;
  need_id: string;
  set_number: number;
  quantity_in_set: number;
  equivalent_amount_cents: number | null;
  due_date: string;
  status: NeedSetStatus;
  pledge_signup_id: string | null;
  pledge_donor_display: string | null;
  pledge_due_date: string | null;
}

export interface TempleNeedWithSets {
  id: string;
  slug: string;
  bucket_type: NeedBucketType;
  category: string;
  total_sets_count: number;
  unit_name: string;
  image_url: string;
  is_urgent_homepage: boolean;
  priority_rank: number;
  name: string;
  description: string;
  sets: TempleNeedSetRow[];
  fulfilledCount: number;
  pledgedCount: number;
  openCount: number;
}

export interface DonationTierItem {
  id: string;
  slug: string;
  tier_group: "ANNUAL_MEMBERSHIP" | "FOUNDING_PATRON" | "DAILY_SEVA_LADDER" | "RECURRING_LIFELINE";
  amount_cents: number;
  billing_interval: string;
  plaque_max_names: number;
  plaque_max_chars: number;
  name: string;
}

export interface FundItem {
  id: string;
  slug: string;
  target_amount_cents: number;
  name: string;
  description: string;
  raised_cents: number;
}

export interface SponsorshipBookingItem {
  id: string;
  seva_type: string;
  service_date: string;
  family_display_name: string;
  sankalp_occasion: string | null;
}

export interface Bucket2PledgeConfirmation {
  signupId: string;
  pledgeId: string;
  needName: string;
  setNumber: number;
  quantityInSet: number;
  unitName: string;
  agreedDueDate: string;
  qrSvgDataUrl: string;
}

export interface Bucket1DonationResult {
  donationRef: string;
  receiptNumber: string;
  amountCents: number;
  patronUnlockedSlug: string | null;
}
