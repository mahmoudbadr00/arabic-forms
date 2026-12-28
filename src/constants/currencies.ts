import type { CountryCode, LocalizedText } from "@/interfaces/Common";

export const currencies: Record<CountryCode, LocalizedText> = {
  EG: { ar: "ج.م", en: "EGP" },
  SA: { ar: "ر.س", en: "SAR" },
  AE: { ar: "د.إ", en: "AED" },
  KW: { ar: "د.ك", en: "KWD" },
  QA: { ar: "ر.ق", en: "QAR" },
  BH: { ar: "د.ب", en: "BHD" },
  OM: { ar: "ر.ع", en: "OMR" },
};
