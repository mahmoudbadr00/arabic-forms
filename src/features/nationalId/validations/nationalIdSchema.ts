import * as Yup from "yup";

import type { CountryCode } from "@/interfaces/Common";
import type { Translate } from "@/lib/i18n/interfaces/I18n";
import { nationalIdFormats } from "../constants/nationalIdFormats";
import type { NationalIdOptions, NationalIdResult } from "../interfaces/NationalId";
import { parseNationalId } from "../utils/parseNationalId";

export interface NationalIdSchemaOptions extends NationalIdOptions {
  country?: CountryCode;
  required?: boolean;
}

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export function nationalIdErrorMessage(t: Translate, id: NationalIdResult): string | null {
  switch (id.error) {
    case null:
      return null;
    case "empty":
      return t("This field is required.");
    case "length":
      return t("The ID number must be {{count}} digits.", {
        count: nationalIdFormats[id.country].lengths.join(" / "),
      });
    case "birth_date":
      return t("The birth date inside the ID number is not valid.");
    case "governorate":
      return t("The governorate inside the ID number is not valid.");
    case "format":
    case "checksum":
      return t("The ID number is not valid.");
  }
}

export const nationalIdSchema = (t: Translate, options: NationalIdSchemaOptions = {}) => {
  const { country = "EG", required = true, ...rules } = options;
  const schema = Yup.string().test("national-id", (value, context) => {
    if (!value) return true;
    const message = nationalIdErrorMessage(t, parseNationalId(value, country, rules));
    return message ? context.createError({ message }) : true;
  });
  return required ? schema.required(t("This field is required.")) : schema;
};
