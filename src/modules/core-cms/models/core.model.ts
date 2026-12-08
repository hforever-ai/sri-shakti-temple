export interface TempleIdentitySetting {
  name: string;
  name_hi: string;
  tagline: string;
  tagline_hi: string;
  ein: string;
  tax_status: string;
  address: string;
  phone: string;
  email: string;
  priest_email: string;
  timezone: string;
  founded_note: string;
  zeffy_url: string;
  zelle_handle: string;
}

export interface LeadershipBoardSetting {
  head_priest: {
    name: string;
    role: string;
    bio: string;
    phone: string;
    email: string;
    image: string;
  };
  board: Array<{
    name: string;
    role: string;
    image: string;
  }>;
}

export interface NavigationItem {
  id: string;
  menu_location: "HEADER" | "MOBILE_TAB" | "DRAWER" | "FOOTER";
  route_path: string;
  icon_name: string | null;
  badge_type: string | null;
  sort_order: number;
}

export interface TickerItem {
  id: string;
  badge_type: "STATUS" | "FESTIVAL" | "YAJMAN" | "URGENT_NEED" | "ALERT";
  link_path: string;
  text: string;
}

export interface LocaleOption {
  code: string;
  native_label: string;
  english_label: string;
  script_code: string;
  line_height_multiplier: number;
}

export interface DarshanStatus {
  isOpenNow: boolean;
  statusLabel: string;
  nextTransitionLabel: string;
  todayScheduleSummary: string;
  eveningAartiTime: string;
  isEveningAartiNow: boolean;
}
