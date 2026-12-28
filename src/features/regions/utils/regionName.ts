import type { CountryCode, Locale } from "@/interfaces/Common";
import { regions } from "../constants/regions";

/** The display name of a stored region code, or the code itself when unknown. */
export function regionName(country: CountryCode, code: string, locale: Locale): string {
  return regions[country].find((region) => region.code === code)?.name[locale] ?? code;
}
