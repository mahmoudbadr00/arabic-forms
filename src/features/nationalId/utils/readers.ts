import { passesLuhn } from "@/utils/checksums";
import { isIsoDate } from "@/utils/isoDate";
import { egyptGovernorateCodes } from "../constants/egyptGovernorates";
import type { NationalIdFormat } from "../interfaces/NationalId";

/**
 * One reader per country. Each receives digits of an accepted length and
 * returns what the number says, or the first rule it breaks.
 *
 * A rule is enforced only where it is documented well enough to refuse a real
 * person over. The gaps are listed in the README's accuracy table.
 */

type Reader = NationalIdFormat["read"];

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** Egypt and Kuwait share the "2 = 19xx, 3 = 20xx" century digit and a YYMMDD date. */
const readCenturyDate = (digits: string, today: string): string | null => {
  const century = { "2": "19", "3": "20" }[digits.charAt(0)];
  if (!century) return null;

  const iso = `${century}${digits.slice(1, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 7)}`;
  return isIsoDate(iso) && iso <= today ? iso : null;
};

/**
 * C YYMMDD GG SSSS X. The last digit is a check digit whose algorithm the
 * Ministry of Interior has not published, so it is deliberately not verified.
 */
export const readEgypt: Reader = (digits, { today }) => {
  const birthDate = readCenturyDate(digits, today);
  if (!birthDate) return "birth_date";

  const governorate = egyptGovernorateCodes[digits.slice(7, 9)];
  if (!governorate) return "governorate";

  return {
    birthDate,
    birthYear: Number(birthDate.slice(0, 4)),
    gender: Number(digits.charAt(12)) % 2 === 1 ? "male" : "female",
    governorate,
  };
};

/** 1 = citizen, 2 = resident (iqama); Luhn. */
export const readSaudi: Reader = (digits) => {
  if (!/^[12]/.test(digits)) return "format";
  if (!passesLuhn(digits)) return "checksum";
  return { holder: digits.startsWith("1") ? "citizen" : "resident" };
};

/**
 * 784 YYYY NNNNNNN C. Valid cards that fail Luhn, or whose year block is not
 * the holder's birth year, have been reported, so neither is enforced.
 */
export const readEmirates: Reader = (digits, { strictChecksum }) => {
  if (!digits.startsWith("784")) return "format";
  const checksumValid = passesLuhn(digits);
  if (strictChecksum && !checksumValid) return "checksum";
  return { checksumValid };
};

/** C YYMMDD SSSS X, with a weighted mod-11 check digit. */
export const readKuwait: Reader = (digits, { today }) => {
  const birthDate = readCenturyDate(digits, today);
  if (!birthDate) return "birth_date";

  const weights = [2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const sum = weights.reduce((total, weight, index) => total + weight * Number(digits.charAt(index)), 0);
  if (11 - (sum % 11) !== Number(digits.charAt(11))) return "checksum";

  return { birthDate, birthYear: Number(birthDate.slice(0, 4)) };
};

/** C YY NNN SSSSS: century, birth year, ISO numeric nationality, serial. */
export const readQatar: Reader = (digits, { today }) => {
  const century = { "2": 1900, "3": 2000 }[digits.charAt(0)];
  if (!century) return "format";

  const birthYear = century + Number(digits.slice(1, 3));
  if (birthYear > Number(today.slice(0, 4))) return "birth_date";

  return { birthYear, nationalityCode: digits.slice(3, 6) };
};

/** No structure that holds for every cardholder is documented; length only. */
export const readLengthOnly: Reader = () => ({});
