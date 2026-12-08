export interface DeityShrine {
  id: string;
  slug: string;
  sort_order: number;
  mool_mantra_devanagari: string;
  mool_mantra_iast: string;
  auspicious_weekdays: number[];
  primary_image_url: string;
  is_featured_triad: boolean;
  name: string;
  description: string;
}

export interface AartiStotra {
  id: string;
  slug: string;
  deity_id: string | null;
  category: string;
  script_devanagari: string;
  script_roman: string;
  recited_weekdays: number[];
  recited_time_local: string | null;
  title: string;
}

export interface LiveStreamState {
  id: string;
  stream_mode: "LIVE_BROADCAST" | "AKHANDA_JYOTI_24X7" | "OFFLINE";
  provider: string;
  embed_or_hls_url: string;
  poster_image_url: string | null;
  is_live_now: boolean;
  totalOfferingsCount: number;
  recentOfferings: Array<{
    id: string;
    offering_type: "DIYA" | "BELL" | "FLOWER";
    devotee_display_name: string;
    city: string | null;
    created_at: string;
  }>;
}

export interface DailyDarshanPost {
  id: string;
  darshan_date: string;
  hero_image_url: string;
  alankar_theme: string | null;
  yajman_name: string | null;
  deity_name: string;
}

export interface MediaGalleryItem {
  id: string;
  album_category: string;
  media_type: string;
  media_url: string;
  aspect_ratio: string;
  is_featured_homepage: boolean;
  caption: string;
}

export interface PujaServiceItem {
  id: string;
  slug: string;
  service_category: string;
  location_modes: string[];
  duration_minutes: number;
  suggested_dakshina_cents: number;
  name: string;
  description: string;
}

export interface SamagriChecklistItem {
  id: string;
  puja_service_id: string;
  quantity_label: string;
  provided_by_temple: boolean;
  in_puja_shop_kit: boolean;
  name: string;
}

export interface TempleProgram {
  id: string;
  slug: string;
  program_type: string;
  schedule_summary: string;
  instructor_name: string | null;
  fee_cents: number;
  name: string;
  description: string;
}

export interface FacilitySpace {
  id: string;
  slug: string;
  sqft_approx: number | null;
  max_capacity: number;
  name: string;
  description: string;
}
