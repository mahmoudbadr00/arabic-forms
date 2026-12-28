import { mod97 } from "@/utils/checksums";
import { toLatinDigits } from "@/utils/digits";
import { ibanFormats } from "../constants/ibanFormats";
import type { IbanCountry, IbanError, IbanResult } from "../interfaces/Iban";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** Uppercase letters and Latin digits only, the form a bank API expects. */
export function cleanIban(input: string): string {
  return toLatinDigits(input).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatIban(input: string): string {
  return cleanIban(input).replace(/(.{4})(?=.)/g, "$1 ");
}

const isIbanCountry = (code: string): code is IbanCountry => Object.hasOwn(ibanFormats, code);

/**
 * Validates country, length, structure and the MOD-97 check digits, in that
 * order, so the first error is the one worth showing.
 */
export function parseIban(input: string, options: { countries?: readonly IbanCountry[] } = {}): IbanResult {
  const value = cleanIban(input);
  const code = value.slice(0, 2);
  const country = isIbanCountry(code) ? code : null;

  const failure = (error: IbanError): IbanResult => ({
    valid: false,
    error,
    value,
    country,
    bankCode: null,
  });

  if (!value) return failure("empty");
  if (!country || (options.countries && !options.countries.includes(country))) return failure("country");

  const { length, bban, bankCodeLength } = ibanFormats[country];
  if (value.length !== length) return failure("length");
  if (!/^\d{2}$/.test(value.slice(2, 4)) || !bban.test(value.slice(4))) return failure("format");
  if (mod97(value.slice(4) + value.slice(0, 4)) !== 1) return failure("checksum");

  return { valid: true, error: null, value, country, bankCode: value.slice(4, 4 + bankCodeLength) };
}

export function isValidIban(input: string, options?: { countries?: readonly IbanCountry[] }): boolean {
  return parseIban(input, options).valid;
}
