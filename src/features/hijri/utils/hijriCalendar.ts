import { epochDayToIso, isoToEpochDay } from "@/utils/isoDate";
import {
  FIRST_HIJRI_EPOCH_DAY,
  FIRST_HIJRI_YEAR,
  LAST_HIJRI_YEAR,
  ummAlQuraYears,
} from "../constants/ummAlQura";
import type { HijriDate } from "../interfaces/Hijri";

/**
 * Umm al-Qura conversion, for 1318-1500 AH (1900-04-30 to 2077-11-16).
 * Anything outside the published tables is null, never an approximation.
 */

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

const lengthFromBits = (bits: number, month: number): number => 29 + ((bits >> (month - 1)) & 1);

/** The epoch day each year starts on, plus one closing entry. */
const yearStarts: readonly number[] = ummAlQuraYears.reduce<number[]>(
  (starts, bits) => {
    let days = 0;
    for (let month = 1; month <= 12; month += 1) days += lengthFromBits(bits, month);
    starts.push(starts[starts.length - 1]! + days);
    return starts;
  },
  [FIRST_HIJRI_EPOCH_DAY],
);

/** 29 or 30, or 0 for a month outside the tables. */
export function hijriMonthLength(year: number, month: number): number {
  const bits = ummAlQuraYears[year - FIRST_HIJRI_YEAR];
  return bits === undefined || !Number.isInteger(month) || month < 1 || month > 12
    ? 0
    : lengthFromBits(bits, month);
}

export function isValidHijriDate({ year, month, day }: HijriDate): boolean {
  return Number.isInteger(day) && day >= 1 && day <= hijriMonthLength(year, month);
}

/** "2024-03-11" to 1 Ramadan 1445. */
export function isoToHijri(iso: string): HijriDate | null {
  const epochDay = isoToEpochDay(iso);
  if (epochDay === null) return null;

  const index = yearStarts.findIndex((start) => start > epochDay) - 1;
  if (index < 0) return null;

  const year = FIRST_HIJRI_YEAR + index;
  let remaining = epochDay - yearStarts[index]!;
  let month = 1;
  while (remaining >= hijriMonthLength(year, month)) {
    remaining -= hijriMonthLength(year, month);
    month += 1;
  }

  return { year, month, day: remaining + 1 };
}

/** 1 Ramadan 1445 to "2024-03-11". */
export function hijriToIso(date: HijriDate): string | null {
  if (!isValidHijriDate(date)) return null;

  let epochDay = yearStarts[date.year - FIRST_HIJRI_YEAR]!;
  for (let month = 1; month < date.month; month += 1) epochDay += hijriMonthLength(date.year, month);

  return epochDayToIso(epochDay + date.day - 1);
}

/** Moves by whole months, clamping the day to the target month's length. */
export function addHijriMonths(date: HijriDate, amount: number): HijriDate | null {
  const index = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(index / 12);
  if (year < FIRST_HIJRI_YEAR || year > LAST_HIJRI_YEAR) return null;

  const month = (index % 12) + 1;
  return { year, month, day: Math.min(date.day, hijriMonthLength(year, month)) };
}
