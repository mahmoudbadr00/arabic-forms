import * as Yup from "yup";

import { countryNames } from "@/constants/countries";
import type { CountryCode, Locale } from "@/interfaces/Common";
import type { Translate } from "@/lib/i18n/interfaces/I18n";
import type { PhoneResult } from "../interfaces/Phone";
import { parsePhone } from "../utils/parsePhone";

export interface PhoneSchemaOptions {
  /** Reads numbers written without a dial code. */
  country?: CountryCode;
  required?: boolean;
  /** Language of the country name inside the message. */
  locale?: Locale;
}

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export function phoneErrorMessage(t: Translate, phone: PhoneResult, locale: Locale = "ar"): string | null {
  switch (phone.error) {
    case null:
      return null;
    case "empty":
      return t("This field is required.");
    case "too_short":
      return t("The phone number is too short.");
    case "too_long":
      return t("The phone number is too long.");
    case "invalid_prefix":
      return t("This is not a mobile number in {{country}}.", {
        country: phone.country ? countryNames[phone.country][locale] : "",
      });
    case "unknown_country":
      return t("Choose a supported country code.");
  }
}

export const phoneSchema = (t: Translate, options: PhoneSchemaOptions = {}) => {
  const { country = "EG", required = true, locale } = options;
  const schema = Yup.string().test("phone", (value, context) => {
    if (!value) return true;
    const message = phoneErrorMessage(t, parsePhone(value, country), locale);
    return message ? context.createError({ message }) : true;
  });
  return required ? schema.required(t("This field is required.")) : schema;
};
