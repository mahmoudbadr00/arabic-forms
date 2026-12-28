import type { Locale } from "@/interfaces/Common";
import { onlyDigits, toArabicDigits, toLatinDigits } from "@/utils/digits";
import { stripInvisibleMarks } from "@/utils/bidi";
import { hijriMonths } from "../constants/hijriNames";
import type { HijriDate } from "../interfaces/Hijri";
import { isValidHijriDate } from "./hijriCalendar";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** "1445/09/01", or "1 رمضان 1445 هـ" with `style: "long"`. */
export function formatHijri(
  date: HijriDate,
  options: { locale?: Locale; style?: "numeric" | "long"; arabicDigits?: boolean } = {},
): string {
  const { locale = "ar", style = "numeric", arabicDigits = false } = options;
  const month = hijriMonths[locale][date.month - 1] ?? "";
  const text =
    style === "long"
      ? `${date.day} ${month} ${date.year} ${locale === "ar" ? "هـ" : "AH"}`
      : `${date.year}/${String(date.month).padStart(2, "0")}/${String(date.day).padStart(2, "0")}`;

  return arabicDigits ? toArabicDigits(text) : text;
}

/** Reads "1445/9/1", "1445-09-01" or "14450901", in any digits. Year comes first. */
export function parseHijri(input: string): HijriDate | null {
  const text = toLatinDigits(stripInvisibleMarks(input)).trim();
  const match = /^(\d{4})[/\-. ](\d{1,2})[/\-. ](\d{1,2})$/.exec(text);
  const compact = onlyDigits(text);

  const parts = match
    ? [match[1], match[2], match[3]]
    : /^\d{8}$/.test(text)
      ? [compact.slice(0, 4), compact.slice(4, 6), compact.slice(6)]
      : null;
  if (!parts) return null;

  const date = { year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]) };
  return isValidHijriDate(date) ? date : null;
}
