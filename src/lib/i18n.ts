import { cookies } from "next/headers";
import appConfig from "@config/app_config.json";
import { queryRows } from "@/lib/db";

export type SupportedLocale = "en" | "hi" | "gu" | "te" | "pa" | "mr" | "bn" | "ta";
export type ReadingProfile = "standard" | "elder-darshan";

export interface LocaleMeta {
  code: SupportedLocale;
  native_label: string;
  english_label: string;
  script_code: string;
  line_height_multiplier: number;
}

export async function getRequestLocaleAndProfile(): Promise<{
  locale: SupportedLocale;
  readingProfile: ReadingProfile;
}> {
  const store = await cookies();
  const rawLocale = store.get(appConfig.localeCookieName)?.value;
  const rawProfile = store.get(appConfig.readingProfileCookieName)?.value;

  const isSupported = appConfig.supportedLocales.includes(rawLocale ?? "");
  const locale = (isSupported ? rawLocale : appConfig.defaultLocale) as SupportedLocale;
  const readingProfile: ReadingProfile = rawProfile === "elder-darshan" ? "elder-darshan" : "standard";
  return { locale, readingProfile };
}

export async function getUiDictionary(locale: SupportedLocale): Promise<Record<string, string>> {
  const rows = await queryRows<{
    translation_key: string;
    locale_code: string;
    translated_text: string;
  }>(
    `SELECT translation_key, locale_code, translated_text
     FROM ui_translations
     WHERE locale_code IN ($1, 'en')`,
    [locale]
  );

  const dict: Record<string, string> = {};
  for (const r of rows) {
    if (r.locale_code === "en" && !(r.translation_key in dict)) {
      dict[r.translation_key] = r.translated_text;
    }
  }
  for (const r of rows) {
    if (r.locale_code === locale) {
      dict[r.translation_key] = r.translated_text;
    }
  }
  return dict;
}

export function t(dict: Record<string, string>, key: string, defaultLabel?: string): string {
  return dict[key] ?? defaultLabel ?? key;
}

export function isIndicLocale(locale: SupportedLocale): boolean {
  return locale !== "en";
}
