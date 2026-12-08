import { queryOne, queryRows } from "@/lib/db";
import type { SupportedLocale } from "@/lib/i18n";
import type {
  LeadershipBoardSetting,
  LocaleOption,
  NavigationItem,
  TempleIdentitySetting,
  TickerItem,
} from "../models/core.model";

export interface ScheduleSlotRow {
  session_label: string;
  opens_at_local: string;
  closes_at_local: string;
  aarti_time_local: string;
}

export async function findSettingByKey<T>(key: string): Promise<T | null> {
  const row = await queryOne<{ value_json: T }>(
    `SELECT value_json FROM site_settings WHERE setting_key = $1 LIMIT 1`,
    [key]
  );
  return row?.value_json ?? null;
}

export async function getTempleIdentity(): Promise<TempleIdentitySetting> {
  const val = await findSettingByKey<TempleIdentitySetting>("temple_identity");
  if (!val) {
    throw new Error("temple_identity missing from site_settings table.");
  }
  return val;
}

export async function getLeadershipBoard(): Promise<LeadershipBoardSetting> {
  const val = await findSettingByKey<LeadershipBoardSetting>("leadership_board");
  if (!val) {
    throw new Error("leadership_board missing from site_settings table.");
  }
  return val;
}

export async function listActiveLocales(): Promise<LocaleOption[]> {
  return queryRows<LocaleOption>(
    `SELECT code, native_label, english_label, script_code, line_height_multiplier::float8 AS line_height_multiplier
     FROM locales
     WHERE is_active = TRUE
     ORDER BY sort_order ASC`
  );
}

export async function listNavigationItems(
  location?: NavigationItem["menu_location"]
): Promise<NavigationItem[]> {
  if (location) {
    return queryRows<NavigationItem>(
      `SELECT id, menu_location, route_path, icon_name, badge_type, sort_order
       FROM navigation_items
       WHERE is_active = TRUE AND menu_location = $1
       ORDER BY sort_order ASC`,
      [location]
    );
  }
  return queryRows<NavigationItem>(
    `SELECT id, menu_location, route_path, icon_name, badge_type, sort_order
     FROM navigation_items
     WHERE is_active = TRUE
     ORDER BY menu_location, sort_order ASC`
  );
}

export async function listActiveTickers(locale: SupportedLocale): Promise<TickerItem[]> {
  return queryRows<TickerItem>(
    `SELECT t.id,
            t.badge_type,
            t.link_path,
            COALESCE(et_loc.translated_text, et_en.translated_text, t.badge_type) AS text
     FROM ticker_announcements t
     LEFT JOIN entity_translations et_loc
       ON et_loc.entity_type = 'ticker' AND et_loc.entity_id = t.id AND et_loc.field_name = 'text' AND et_loc.locale_code = $1
     LEFT JOIN entity_translations et_en
       ON et_en.entity_type = 'ticker' AND et_en.entity_id = t.id AND et_en.field_name = 'text' AND et_en.locale_code = 'en'
     WHERE t.is_active = TRUE
       AND (t.starts_at IS NULL OR t.starts_at <= now())
       AND (t.ends_at IS NULL OR t.ends_at >= now())
     ORDER BY t.priority DESC`,
    [locale]
  );
}

export async function listSchedulesByWeekday(dayOfWeek: number): Promise<ScheduleSlotRow[]> {
  return queryRows<ScheduleSlotRow>(
    `SELECT session_label, opens_at_local::text, closes_at_local::text, aarti_time_local::text
     FROM darshan_schedules
     WHERE day_of_week = $1 AND is_active = TRUE
     ORDER BY opens_at_local ASC`,
    [dayOfWeek]
  );
}
