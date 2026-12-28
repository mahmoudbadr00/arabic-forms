import * as Yup from "yup";

import type { Translate } from "@/lib/i18n/interfaces/I18n";
import { ibanFormats } from "../constants/ibanFormats";
import type { IbanCountry, IbanResult } from "../interfaces/Iban";
import { parseIban } from "../utils/parseIban";

export interface IbanSchemaOptions {
  /** Accept only these countries. Defaults to every supported one. */
  countries?: readonly IbanCountry[];
  required?: boolean;
}

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export function ibanErrorMessage(
  t: Translate,
  iban: IbanResult,
  countries: readonly IbanCountry[] = Object.keys(ibanFormats) as IbanCountry[],
): string | null {
  switch (iban.error) {
    case null:
      return null;
    case "empty":
      return t("This field is required.");
    case "country":
      return t("Enter an IBAN that starts with one of: {{countries}}.", {
        countries: countries.join(", "),
      });
    case "length":
      return t("The IBAN must be {{count}} characters.", {
        count: iban.country ? ibanFormats[iban.country].length : "",
      });
    case "format":
    case "checksum":
      return t("The IBAN is not valid. Check it digit by digit.");
  }
}

export const ibanSchema = (t: Translate, options: IbanSchemaOptions = {}) => {
  const { countries, required = true } = options;
  const schema = Yup.string().test("iban", (value, context) => {
    if (!value) return true;
    const message = ibanErrorMessage(t, parseIban(value, { countries }), countries);
    return message ? context.createError({ message }) : true;
  });
  return required ? schema.required(t("This field is required.")) : schema;
};
