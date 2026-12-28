import type { countryCodes } from "@/constants/countries";

/** The markets this library knows: Egypt and the six Gulf states. */
export type CountryCode = (typeof countryCodes)[number];

export type Locale = "ar" | "en";

export type Direction = "rtl" | "ltr";

export type LocalizedText = Record<Locale, string>;
