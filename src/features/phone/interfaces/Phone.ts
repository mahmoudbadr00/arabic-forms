import type { CountryCode } from "@/interfaces/Common";

export interface PhoneCountry {
  code: CountryCode;
  dialCode: string;
  /** The "0" dialled before the number inside the country; empty in the four that have none. */
  trunkPrefix: "0" | "";
  /** Mobile ranges, tested against the national number without its trunk prefix. */
  mobilePattern: RegExp;
  /** Digits in the national number, without the trunk prefix. */
  length: number;
  /** Grouping of the national number without the trunk prefix. */
  mask: string;
  /** National number of an unassigned-looking example, for placeholders. */
  example: string;
}

export type PhoneError = "empty" | "unknown_country" | "too_short" | "too_long" | "invalid_prefix";

export type PhoneFormat = "e164" | "international" | "national";

export type PhoneResult =
  | { valid: true; error: null; country: CountryCode; national: string; e164: string }
  | { valid: false; error: PhoneError; country: CountryCode | null; national: string; e164: null };

export type EgyptianCarrier = "vodafone" | "etisalat" | "orange" | "we";
