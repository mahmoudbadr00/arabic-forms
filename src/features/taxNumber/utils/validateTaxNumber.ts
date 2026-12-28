import type { CountryCode } from "@/interfaces/Common";
import { onlyDigits } from "@/utils/digits";
import { taxFormats } from "../constants/taxFormats";
import type { TaxCountry } from "../interfaces/TaxNumber";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export function isTaxCountry(country: CountryCode): country is TaxCountry {
  return Object.hasOwn(taxFormats, country);
}

/** Structure only; no public check digit is documented for these numbers. */
export function isValidTaxNumber(input: string, country: TaxCountry): boolean {
  return taxFormats[country].pattern.test(onlyDigits(input));
}
