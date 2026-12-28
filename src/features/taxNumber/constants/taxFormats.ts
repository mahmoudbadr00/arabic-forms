import type { TaxFormat } from "../interfaces/TaxNumber";

/**
 * Egypt: 9-digit registration number. Saudi Arabia: 15-digit VAT number that
 * starts and ends with 3 (ZATCA rule BR-KSA-40). UAE: 15-digit TRN.
 */
export const taxFormats = {
  EG: { length: 9, pattern: /^\d{9}$/, mask: "###-###-###" },
  SA: { length: 15, pattern: /^3\d{13}3$/, mask: "###############" },
  AE: { length: 15, pattern: /^\d{15}$/, mask: "###############" },
} as const satisfies Record<string, TaxFormat>;

export const SAUDI_REGISTER_LENGTH = 10;
