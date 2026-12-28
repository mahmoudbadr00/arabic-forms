import type { taxFormats } from "../constants/taxFormats";

export type TaxCountry = keyof typeof taxFormats;

export interface TaxFormat {
  length: number;
  pattern: RegExp;
  mask: string;
}
