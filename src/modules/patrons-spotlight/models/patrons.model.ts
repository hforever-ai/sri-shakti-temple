export interface PatronProfileSummary {
  id: string;
  family_id: string;
  slug: string;
  tier_code: "SANRAKSHAK_1101" | "SHAKTI_STAMBH_5101" | "AAJIVAN_11001" | "MAIN_FOUNDER_25001";
  display_title: string;
  honoree_dedication: string | null;
  native_roots: string | null;
  family_blessing_note: string | null;
  show_gotra: boolean;
  gotra: string | null;
  city_state: string | null;
  qr_wall_code: string;
  lifetime_donated_cents: number;
  p2p_referred_cents: number;
  published_at: string;
}

export interface SevaSpotlightItem {
  id: string;
  spotlight_month: string;
  spotlight_category: "PATRON_PILLAR" | "COMMUNITY_SEVA_CHAMPION";
  display_name: string;
  patron_slug: string | null;
  metrics_snapshot_json: {
    lifetime_usd?: number;
    month_usd?: number;
    streak_months?: number;
    p2p_inspired_usd?: number;
    volunteer_hours?: number;
    goods_sets_fulfilled?: number;
    story?: string;
  };
}

export interface DonorCandidateRow {
  family_id: string;
  family_display_name: string;
  patron_slug: string | null;
  tier_code: string | null;
  candidate_track: string;
  current_month_donated_cents: number;
  lifetime_donated_cents: number;
  current_month_goods_count: number;
  active_recurring_streak_months: number;
  p2p_referred_cents: number;
  current_month_volunteer_hours: number;
  composite_seva_score: number;
}

export interface BusinessSevaPartner {
  id: string;
  business_name: string;
  logo_url: string;
  website_url: string;
  city_state: string;
  neutral_service_line: string;
  seva_category: string;
  tier_level: "GOLD" | "SILVER" | "BRONZE";
}
