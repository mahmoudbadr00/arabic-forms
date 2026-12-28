/**
 * Calendar dates as "YYYY-MM-DD" strings.
 *
 * A birth date has no time zone. Keeping it out of `Date` objects at the edges
 * is what stops it from sliding a day when the server is in another zone.
 */

const DAY_MS = 86_400_000;
const isoPattern = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

export function toIsoDate(year: number, month: number, day: number): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** Days since 1970-01-01, or null when the date does not exist. */
export function isoToEpochDay(iso: string): number | null {
  const match = isoPattern.exec(iso);
  if (!match) return null;

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(0);
  // setUTCFullYear, because Date.UTC reads years below 100 as 19xx.
  date.setUTCFullYear(year, month - 1, day);

  const exists = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return exists ? Math.round(date.getTime() / DAY_MS) : null;
}

export function epochDayToIso(epochDay: number): string {
  return new Date(epochDay * DAY_MS).toISOString().slice(0, 10);
}

export function isIsoDate(text: string): boolean {
  return isoToEpochDay(text) !== null;
}

/** Today where the user is, not in UTC. */
export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
