/**
 * Calendar dates for ordering, in India Standard Time. Dates are plain
 * "YYYY-MM-DD" strings (what <input type="date"> uses), so no time zone
 * can shift them once computed. Only "today" depends on the clock.
 */

/** Where we bake and deliver. Every "today" is today here. */
export const ORDER_TIME_ZONE = "Asia/Kolkata";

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
