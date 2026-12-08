import appConfig from "@config/app_config.json";
import { ValidationError } from "@/lib/errors";

export function formatUsdFromCents(cents: number | string | null | undefined): string {
  const numeric = typeof cents === "string" ? Number(cents) : cents;
  if (numeric === null || numeric === undefined || Number.isNaN(numeric)) {
    return "$0";
  }
  const dollars = numeric / 100;
  return Number.isInteger(dollars)
    ? `$${dollars.toLocaleString("en-US")}`
    : `$${dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatChicagoDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) {
    throw new ValidationError("Invalid date provided for formatting.");
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: appConfig.templeTimezone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function formatChicagoTime(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) {
    throw new ValidationError("Invalid timestamp provided for formatting.");
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: appConfig.templeTimezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function getChicagoTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: appConfig.templeTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getChicagoCurrentMinutes(): { dayOfWeek: number; minutesOfDay: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: appConfig.templeTimezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayOfWeek = Math.max(0, dayNames.indexOf(map.weekday ?? "Sun"));
  const hr = Number(map.hour ?? "0") % 24;
  const min = Number(map.minute ?? "0");
  return { dayOfWeek, minutesOfDay: hr * 60 + min };
}

export function sqlTimeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(":");
  return Number(hStr) * 60 + Number(mStr);
}

export function formatSqlTime12h(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${ampm}`;
}
