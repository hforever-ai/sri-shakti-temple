import { formatSqlTime12h, getChicagoCurrentMinutes, sqlTimeToMinutes } from "@/lib/format";
import { t, type SupportedLocale } from "@/lib/i18n";
import type { DarshanStatus } from "../models/core.model";
import {
  getLeadershipBoard,
  getTempleIdentity,
  listActiveLocales,
  listActiveTickers,
  listNavigationItems,
  listSchedulesByWeekday,
} from "../repositories/core.repository";

export async function getDarshanStatusNow(
  locale: SupportedLocale,
  dict: Record<string, string>
): Promise<DarshanStatus> {
  const { dayOfWeek, minutesOfDay } = getChicagoCurrentMinutes();
  const slots = await listSchedulesByWeekday(dayOfWeek);
  const morning = slots.find((s) => s.session_label === "MORNING");
  const evening = slots.find((s) => s.session_label === "EVENING");

  let isOpenNow = false;
  let nextTransitionLabel = "Evening 5:30 PM";
  let eveningAartiTime = "7:30 PM";
  let isEveningAartiNow = false;

  for (const s of slots) {
    const startM = sqlTimeToMinutes(s.opens_at_local);
    const endM = sqlTimeToMinutes(s.closes_at_local);
    if (minutesOfDay >= startM && minutesOfDay < endM) {
      isOpenNow = true;
      nextTransitionLabel = `Closes at ${formatSqlTime12h(s.closes_at_local)}`;
    }
    if (s.session_label === "EVENING") {
      eveningAartiTime = formatSqlTime12h(s.aarti_time_local);
      const aartiM = sqlTimeToMinutes(s.aarti_time_local);
      isEveningAartiNow = minutesOfDay >= aartiM && minutesOfDay < aartiM + 30;
    }
  }

  if (!isOpenNow && morning && evening) {
    const mStart = sqlTimeToMinutes(morning.opens_at_local);
    const eStart = sqlTimeToMinutes(evening.opens_at_local);
    if (minutesOfDay < mStart) {
      nextTransitionLabel = `Opens ${formatSqlTime12h(morning.opens_at_local)}`;
    } else if (minutesOfDay < eStart) {
      nextTransitionLabel = `Reopens ${formatSqlTime12h(evening.opens_at_local)}`;
    } else {
      nextTransitionLabel = "Opens 9:00 AM CT";
    }
  }

  const todayScheduleSummary = slots
    .map((s) => `${formatSqlTime12h(s.opens_at_local)} – ${formatSqlTime12h(s.closes_at_local)}`)
    .join(" · ");

  return {
    isOpenNow,
    statusLabel: isOpenNow
      ? t(dict, "status.open_now", "Mandir Open Now")
      : t(dict, "status.closed_now", "Sanctum Resting"),
    nextTransitionLabel,
    todayScheduleSummary: todayScheduleSummary || "9:00 AM – 12:00 PM · 5:30 PM – 8:30 PM",
    eveningAartiTime,
    isEveningAartiNow,
  };
}

export async function getShellChromeData(
  locale: SupportedLocale,
  dict: Record<string, string>
) {
  const [identity, locales, headerNav, mobileNav, drawerNav, footerNav, tickers, darshanStatus] =
    await Promise.all([
      getTempleIdentity(),
      listActiveLocales(),
      listNavigationItems("HEADER"),
      listNavigationItems("MOBILE_TAB"),
      listNavigationItems("DRAWER"),
      listNavigationItems("FOOTER"),
      listActiveTickers(locale),
      getDarshanStatusNow(locale, dict),
    ]);

  return {
    identity,
    locales,
    headerNav,
    mobileNav,
    drawerNav,
    footerNav,
    tickers,
    darshanStatus,
    locale,
  };
}

export async function getLeadershipOverview() {
  const [identity, leadership] = await Promise.all([getTempleIdentity(), getLeadershipBoard()]);
  return { identity, leadership };
}
