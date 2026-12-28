import * as Yup from "yup";

import type { Translate } from "@/lib/i18n/interfaces/I18n";
import { onlyDigits } from "@/utils/digits";
import { SAUDI_REGISTER_LENGTH } from "../constants/taxFormats";
import type { TaxCountry } from "../interfaces/TaxNumber";
import { isValidTaxNumber } from "../utils/validateTaxNumber";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export const taxNumberSchema = (
  t: Translate,
  { country = "EG", required = true }: { country?: TaxCountry; required?: boolean } = {},
) => {
  const schema = Yup.string().test(
    "tax-number",
    t("The tax number is not valid."),
    (value) => !value || isValidTaxNumber(value, country),
  );
  return required ? schema.required(t("This field is required.")) : schema;
};

/** Saudi commercial registration number: ten digits. */
export const saudiRegisterSchema = (t: Translate, { required = true }: { required?: boolean } = {}) => {
  const schema = Yup.string().test(
    "commercial-register",
    t("The commercial register must be {{count}} digits.", { count: SAUDI_REGISTER_LENGTH }),
    (value) => !value || onlyDigits(value).length === SAUDI_REGISTER_LENGTH,
  );
  return required ? schema.required(t("This field is required.")) : schema;
};
