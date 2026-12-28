import type { CountryCode, LocalizedText } from "@/interfaces/Common";

export const countryCodes = ["EG", "SA", "AE", "KW", "QA", "BH", "OM"] as const;

export const countryNames: Record<CountryCode, LocalizedText> = {
  EG: { ar: "مصر", en: "Egypt" },
  SA: { ar: "السعودية", en: "Saudi Arabia" },
  AE: { ar: "الإمارات", en: "United Arab Emirates" },
  KW: { ar: "الكويت", en: "Kuwait" },
  QA: { ar: "قطر", en: "Qatar" },
  BH: { ar: "البحرين", en: "Bahrain" },
  OM: { ar: "عُمان", en: "Oman" },
};
