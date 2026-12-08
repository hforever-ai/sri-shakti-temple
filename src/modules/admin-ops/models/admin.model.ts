export interface AdminPledgeDeskRow {
  id: string;
  signup_id: string;
  pledge_status: "PLEDGED" | "FULFILLED" | "RELEASED_EXPIRED" | "CANCELLED";
  donor_name: string;
  donor_phone: string;
  donor_email: string;
  agreed_due_date: string;
  preferred_dropoff_window: string | null;
  need_name: string;
  set_number: number;
  quantity_in_set: number;
  unit_name: string;
  received_at: string | null;
  in_kind_receipt_number: string | null;
}

export interface PriestSankalpEntry {
  kind: "SPONSORSHIP" | "PUJA_BOOKING";
  reference: string;
  serviceName: string;
  scheduledLabel: string;
  sankalpNames: string;
  gotra: string | null;
  locationMode: string;
  status: string;
}

export interface PortalFamilySummary {
  familyId: string;
  familyDisplayName: string;
  gotra: string | null;
  nakshatra: string | null;
  lifetimeDonatedCents: number;
  patronSlug: string | null;
  tithis: Array<{
    id: string;
    honoree_name: string;
    occasion_type: string;
    hindu_month: string;
    paksha: string;
    tithi_number: number;
    next_gregorian_date: string | null;
  }>;
  receipts: Array<{
    receipt_number: string;
    receipt_kind: string;
    tax_year: number;
    gross_amount_cents: number | null;
    in_kind_items_description: string | null;
    issued_at: string;
  }>;
  pledges: Array<{
    signup_id: string;
    pledge_status: string;
    agreed_due_date: string;
    need_name: string;
    set_number: number;
  }>;
}
