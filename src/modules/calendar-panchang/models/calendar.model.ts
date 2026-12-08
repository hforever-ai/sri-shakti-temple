export interface PanchangDayRecord {
  panchang_date: string;
  vikram_samvat: number;
  lunar_month_purnimanta: string;
  paksha: "SHUKLA" | "KRISHNA";
  tithi_name: string;
  tithi_number: number;
  nakshatra_name: string;
  sunrise_at: string;
  sunset_at: string;
  rahu_kaalam_start: string;
  rahu_kaalam_end: string;
  abhijit_start: string;
  abhijit_end: string;
  is_ekadashi: boolean;
  ekadashi_name: string | null;
  is_pradosh: boolean;
  is_purnima: boolean;
  is_amavasya: boolean;
  is_sankashti: boolean;
  is_masik_durgashtami: boolean;
  is_masik_shivratri: boolean;
}

export interface TempleEvent {
  id: string;
  slug: string;
  event_type: string;
  deity_id: string | null;
  recurrence_rrule: string | null;
  starts_at: string;
  ends_at: string;
  campus_zone: string;
  banner_image_url: string;
  rsvp_enabled: boolean;
  max_capacity: number | null;
  prasad_served: boolean;
  is_major_red_highlight: boolean;
  title: string;
  description: string;
  rsvp_count: number;
}

export interface EventSponsorshipPackage {
  id: string;
  event_id: string;
  tier_code: string;
  amount_cents: number;
  max_slots: number | null;
  claimed_slots: number;
  includes_sankalp: boolean;
  title: string;
}

export interface RsvpConfirmation {
  id: string;
  checkinCode: string;
  eventSlug: string;
  eventTitle: string;
  totalGuests: number;
}
