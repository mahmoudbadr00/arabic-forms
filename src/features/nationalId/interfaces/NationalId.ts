import type { CountryCode } from "@/interfaces/Common";

export type NationalIdError =
  | "empty"
  | "length"
  | "format"
  | "birth_date"
  | "governorate"
  | "checksum";

export interface NationalIdDetails {
  /** "YYYY-MM-DD", where the number encodes a full date. */
  birthDate?: string;
  birthYear?: number;
  gender?: "male" | "female";
  /** Region code from `regions.EG`, or "abroad". */
  governorate?: string;
  holder?: "citizen" | "resident";
  /** ISO 3166-1 numeric. */
  nationalityCode?: string;
  /** Set where a check digit exists but is reported instead of enforced. */
  checksumValid?: boolean;
}

export type NationalIdResult =
  | { valid: true; error: null; country: CountryCode; value: string; details: NationalIdDetails }
  | { valid: false; error: NationalIdError; country: CountryCode; value: string; details: null };

export interface NationalIdOptions {
  /** Enforce check digits that are only reported by default (Emirates ID). */
  strictChecksum?: boolean;
  /** "YYYY-MM-DD" used to refuse birth dates in the future. Defaults to today. */
  today?: string;
}

/** What one country's reader answers: details, or why it refused. */
export type NationalIdReading = NationalIdDetails | NationalIdError;

export interface NationalIdFormat {
  /** Accepted lengths, shortest first. */
  lengths: readonly number[];
  mask: string;
  read: (digits: string, options: Required<NationalIdOptions>) => NationalIdReading;
}
