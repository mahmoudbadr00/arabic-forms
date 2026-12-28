import type { CountryCode } from "@/interfaces/Common";
import type { EgyptianCarrier, PhoneCountry } from "../interfaces/Phone";

/**
 * Ranges are matched on their first two digits. Regulators open sub-ranges
 * more often than a form gets redeployed, and refusing a real subscriber costs
 * more than accepting an unallocated number. `__tests__/phoneOracle.test.ts`
 * proves that nothing libphonenumber accepts is ever refused here.
 */
export const phoneCountries: Record<CountryCode, PhoneCountry> = {
  EG: {
    code: "EG",
    dialCode: "20",
    trunkPrefix: "0",
    mobilePattern: /^1[0125]\d{8}$/,
    length: 10,
    mask: "### ### ####",
    example: "1001234567",
  },
  SA: {
    code: "SA",
    dialCode: "966",
    trunkPrefix: "0",
    mobilePattern: /^5[013-9]\d{7}$/,
    length: 9,
    mask: "## ### ####",
    example: "501234567",
  },
  AE: {
    code: "AE",
    dialCode: "971",
    trunkPrefix: "0",
    mobilePattern: /^5[02-68]\d{7}$/,
    length: 9,
    mask: "## ### ####",
    example: "501234567",
  },
  KW: {
    code: "KW",
    dialCode: "965",
    trunkPrefix: "",
    mobilePattern: /^(?:5[0-25-9]|[69]\d|41)\d{6}$/,
    length: 8,
    mask: "#### ####",
    example: "50012345",
  },
  QA: {
    code: "QA",
    dialCode: "974",
    trunkPrefix: "",
    mobilePattern: /^[3567]\d{7}$/,
    length: 8,
    mask: "#### ####",
    example: "33123456",
  },
  BH: {
    code: "BH",
    dialCode: "973",
    trunkPrefix: "",
    mobilePattern: /^(?:3\d|6[346])\d{6}$/,
    length: 8,
    mask: "#### ####",
    example: "36001234",
  },
  OM: {
    code: "OM",
    dialCode: "968",
    trunkPrefix: "",
    mobilePattern: /^(?:7[124-9]|9\d)\d{6}$/,
    length: 8,
    mask: "#### ####",
    example: "92123456",
  },
};

export const egyptianCarrierPrefixes: Record<string, EgyptianCarrier> = {
  "10": "vodafone",
  "11": "etisalat",
  "12": "orange",
  "15": "we",
};
