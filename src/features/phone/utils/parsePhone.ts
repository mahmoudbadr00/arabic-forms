import { countryCodes } from "@/constants/countries";
import type { CountryCode } from "@/interfaces/Common";
import { stripInvisibleMarks } from "@/utils/bidi";
import { onlyDigits, toLatinDigits } from "@/utils/digits";
import { egyptianCarrierPrefixes, phoneCountries } from "../constants/phoneCountries";
import type { EgyptianCarrier, PhoneError, PhoneResult } from "../interfaces/Phone";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

const failure = (error: PhoneError, country: CountryCode | null, national = ""): PhoneResult => ({
  valid: false,
  error,
  country,
  national,
  e164: null,
});

const stripTrunk = (digits: string, country: CountryCode): string => {
  const { trunkPrefix } = phoneCountries[country];
  return trunkPrefix && digits.startsWith(trunkPrefix) ? digits.slice(1) : digits;
};

/**
 * Splits any way a number gets written ("٠١٠٠ ١٢٣ ٤٥٦٧", "+20 100…",
 * "00201…", "+2 0100…") into its country and national number.
 */
export function splitPhone(
  input: string,
  defaultCountry?: CountryCode,
): { country: CountryCode | null; national: string } {
  const text = toLatinDigits(stripInvisibleMarks(input)).trim();
  let digits = onlyDigits(text);
  let international = text.startsWith("+");

  if (!international && digits.startsWith("00")) {
    international = true;
    digits = digits.slice(2);
  }

  if (international) {
    const country = countryCodes.find((code) => digits.startsWith(phoneCountries[code].dialCode));
    if (!country) return { country: null, national: digits };
    return {
      country,
      national: stripTrunk(digits.slice(phoneCountries[country].dialCode.length), country),
    };
  }

  if (!defaultCountry) return { country: null, national: digits };

  // "201001234567": the dial code typed without its plus. Only when the length
  // proves it, since a national number may legitimately start with those digits.
  const { dialCode, length } = phoneCountries[defaultCountry];
  if (digits.startsWith(dialCode) && digits.length === dialCode.length + length) {
    return { country: defaultCountry, national: digits.slice(dialCode.length) };
  }

  return { country: defaultCountry, national: stripTrunk(digits, defaultCountry) };
}

/** Parses and validates a mobile number. `defaultCountry` reads numbers written without a dial code. */
export function parsePhone(input: string, defaultCountry?: CountryCode): PhoneResult {
  const { country, national } = splitPhone(input, defaultCountry);

  if (!national) return failure("empty", country);
  if (!country) return failure("unknown_country", null, national);

  const { length, mobilePattern, dialCode } = phoneCountries[country];
  if (national.length < length) return failure("too_short", country, national);
  if (national.length > length) return failure("too_long", country, national);
  if (!mobilePattern.test(national)) return failure("invalid_prefix", country, national);

  return { valid: true, error: null, country, national, e164: `+${dialCode}${national}` };
}

export function isValidPhone(input: string, defaultCountry?: CountryCode): boolean {
  return parsePhone(input, defaultCountry).valid;
}

/**
 * The network an Egyptian prefix was allocated to. Number portability means
 * the subscriber may have moved since, so treat it as a hint and never as fact.
 */
export function getEgyptianCarrier(input: string): EgyptianCarrier | null {
  const phone = parsePhone(input, "EG");
  if (!phone.valid || phone.country !== "EG") return null;
  return egyptianCarrierPrefixes[phone.national.slice(0, 2)] ?? null;
}
