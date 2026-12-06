/**
 * Calendar dates for ordering, in India Standard Time. Dates are plain
 * "YYYY-MM-DD" strings (as in ISO 8601), so no time zone
 * can shift them once computed. Only "today" depends on the clock.
 */

/** Where we bake and deliver. Every "today" is today here. */
const ORDER_TIME_ZONE = "Asia/Kolkata";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

// en-CA formats as YYYY-MM-DD.
const kolkataDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: ORDER_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** True for a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function parts(isoDate: string): { year: number; month: number; day: number } {
  if (!isIsoDate(isoDate)) {
    throw new RangeError(`Expected a YYYY-MM-DD date, got "${isoDate}"`);
  }
  const [year, month, day] = isoDate.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  return { year, month, day };
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** Today's date in India, e.g. 2 Dec at 23:30 UTC is already "2026-12-03". */
export function todayInKolkata(now: Date = new Date()): string {
  return kolkataDay.format(now);
}

/** `isoDate` plus `days` calendar days (negative goes back). */
export function addDays(isoDate: string, days: number): string {
  const { year, month, day } = parts(isoDate);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

/** "2026-12-05" → "5 Dec". */
export function formatShortDate(isoDate: string): string {
  const { month, day } = parts(isoDate);
  return `${day} ${MONTHS[month - 1]}`;
}

/** "2026-12-05" → "5 Dec 2026" (d MMM yyyy). */
export function formatLongDate(isoDate: string): string {
  return `${formatShortDate(isoDate)} ${parts(isoDate).year}`;
}

/** `isoDate` a number of months on, kept within the month: 31 Jan → 28 Feb. */
export function addMonths(isoDate: string, months: number): string {
  const { year, month, day } = parts(isoDate);
  const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay)))
    .toISOString()
    .slice(0, 10);
}

/** 0 for Sunday to 6 for Saturday. */
export function weekday(isoDate: string): number {
  const { year, month, day } = parts(isoDate);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** The month of `isoDate` as weeks from Sunday; null outside the month. */
export function monthWeeks(isoDate: string): (string | null)[][] {
  const { year, month } = parts(isoDate);
  const first = `${isoDate.slice(0, 7)}-01`;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [
    ...Array.from({ length: weekday(first) }, () => null),
    ...Array.from({ length }, (_, i) => addDays(first, i)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
}

/** "2026-12-05" → "December 2026". */
export function formatMonth(isoDate: string): string {
  const { year, month } = parts(isoDate);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** "2026-12-05" → "Saturday, 5 December 2026". */
export function formatDay(isoDate: string): string {
  return `${DAY_NAMES[weekday(isoDate)]}, ${parts(isoDate).day} ${formatMonth(isoDate)}`;
}

/** Whole calendar days from `from` to `to`: 1 Dec → 3 Dec is 2, back is -2. */
export function daysBetween(from: string, to: string): number {
  const utc = (iso: string) => {
    const { year, month, day } = parts(iso);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

const kolkataTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: ORDER_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** A moment as India's clock shows it, e.g. "6 Dec, 4:05 pm". */
export function formatShortDateTime(moment: Date): string {
  const time = kolkataTime.format(moment).replace(/\s/g, " ").toLowerCase();
  return `${formatShortDate(todayInKolkata(moment))}, ${time}`;
}
