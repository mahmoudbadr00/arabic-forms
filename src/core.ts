/** Framework-free parsing, validation and formatting. No React, no Yup. */
export { countryCodes, countryNames } from "./constants/countries";
export type { CountryCode, Direction, Locale, LocalizedText } from "./interfaces/Common";

export { isArabicName, normalizeArabic } from "./utils/arabicText";
export { isolateLtr, stripInvisibleMarks } from "./utils/bidi";
export { onlyDigits, toArabicDigits, toLatinDigits } from "./utils/digits";
export { applyMask } from "./utils/mask";
export { isIsoDate, todayIso } from "./utils/isoDate";

export { phoneCountries } from "./features/phone/constants/phoneCountries";
export { formatPhone } from "./features/phone/utils/formatPhone";
export { getEgyptianCarrier, isValidPhone, parsePhone } from "./features/phone/utils/parsePhone";
export type {
  EgyptianCarrier,
  PhoneCountry,
  PhoneError,
  PhoneFormat,
  PhoneResult,
} from "./features/phone/interfaces/Phone";

export {
  formatNationalId,
  isValidNationalId,
  parseNationalId,
} from "./features/nationalId/utils/parseNationalId";
export type {
  NationalIdDetails,
  NationalIdError,
  NationalIdOptions,
  NationalIdResult,
} from "./features/nationalId/interfaces/NationalId";

export { cleanIban, formatIban, isValidIban, parseIban } from "./features/iban/utils/parseIban";
export type { IbanCountry, IbanError, IbanResult } from "./features/iban/interfaces/Iban";

export {
  addHijriMonths,
  hijriMonthLength,
  hijriToIso,
  isoToHijri,
  isValidHijriDate,
} from "./features/hijri/utils/hijriCalendar";
export { formatHijri, parseHijri } from "./features/hijri/utils/formatHijri";
export { hijriMonths } from "./features/hijri/constants/hijriNames";
export type { HijriDate } from "./features/hijri/interfaces/Hijri";

export { isTaxCountry, isValidTaxNumber } from "./features/taxNumber/utils/validateTaxNumber";
export type { TaxCountry } from "./features/taxNumber/interfaces/TaxNumber";

export { regions } from "./features/regions/constants/regions";
export { regionName } from "./features/regions/utils/regionName";
export type { Region } from "./features/regions/interfaces/Region";
