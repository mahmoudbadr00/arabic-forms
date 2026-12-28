import type { CountryCode } from "@/interfaces/Common";
import { onlyDigits } from "@/utils/digits";
import { todayIso } from "@/utils/isoDate";
import { applyMask } from "@/utils/mask";
import { nationalIdFormats } from "../constants/nationalIdFormats";
import type { NationalIdError, NationalIdOptions, NationalIdResult } from "../interfaces/NationalId";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/**
 * Validates a national or resident ID and reads what it encodes.
 *
 * `valid` means well-formed. Whether the number was ever issued is something
 * only the issuing authority can answer.
 */
export function parseNationalId(
  input: string,
  country: CountryCode,
  options: NationalIdOptions = {},
): NationalIdResult {
  const value = onlyDigits(input);
  const { lengths, read } = nationalIdFormats[country];

  const failure = (error: NationalIdError): NationalIdResult => ({
    valid: false,
    error,
    country,
    value,
    details: null,
  });

  if (!value) return failure("empty");
  if (!lengths.includes(value.length)) return failure("length");

  const reading = read(value, {
    strictChecksum: options.strictChecksum ?? false,
    today: options.today ?? todayIso(),
  });

  return typeof reading === "string"
    ? failure(reading)
    : { valid: true, error: null, country, value, details: reading };
}

export function isValidNationalId(
  input: string,
  country: CountryCode,
  options?: NationalIdOptions,
): boolean {
  return parseNationalId(input, country, options).valid;
}

export function formatNationalId(input: string, country: CountryCode): string {
  return applyMask(onlyDigits(input), nationalIdFormats[country].mask);
}
