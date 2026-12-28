import type { CountryCode } from "@/interfaces/Common";
import { applyMask } from "@/utils/mask";
import { phoneCountries } from "../constants/phoneCountries";
import type { PhoneFormat } from "../interfaces/Phone";
import { parsePhone } from "./parsePhone";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** Groups the digits of a national number while it is typed, with or without its trunk "0". */
export function maskNationalNumber(digits: string, country: CountryCode): string {
  const { mask, trunkPrefix } = phoneCountries[country];
  const hasTrunk = trunkPrefix !== "" && digits.startsWith(trunkPrefix);
  return applyMask(digits, hasTrunk ? `#${mask}` : mask);
}

/** Formats a valid number; returns the input untouched when it is not one. */
export function formatPhone(
  input: string,
  options: { country?: CountryCode; format?: PhoneFormat } = {},
): string {
  const { country, format = "international" } = options;
  const phone = parsePhone(input, country);
  if (!phone.valid) return input;
  if (format === "e164") return phone.e164;

  const { dialCode, trunkPrefix } = phoneCountries[phone.country];
  return format === "national"
    ? maskNationalNumber(`${trunkPrefix}${phone.national}`, phone.country)
    : `+${dialCode} ${maskNationalNumber(phone.national, phone.country)}`;
}
