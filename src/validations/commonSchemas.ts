import * as Yup from "yup";

import type { Translate } from "@/lib/i18n/interfaces/I18n";
import { isArabicName } from "@/utils/arabicText";
import { onlyDigits, toLatinDigits } from "@/utils/digits";
import { matchesAccept, megabytes } from "@/utils/fileRules";

/**
 * Schema factories every form shares. Each takes `t` first, so rebuilding the
 * schema on a locale change re-resolves its messages.
 */

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export const textSchema = (
  t: Translate,
  { required = true, min = 0, max = 255 }: { required?: boolean; min?: number; max?: number } = {},
) => {
  const schema = Yup.string()
    .trim()
    .max(max, t("Enter no more than {{count}} characters.", { count: max }))
    .test(
      "min",
      t("Enter at least {{count}} characters.", { count: min }),
      (value) => !value || value.length >= min,
    );
  return required ? schema.required(t("This field is required.")) : schema;
};

export const emailSchema = (t: Translate, { required = true }: { required?: boolean } = {}) => {
  // Yup accepts "a@b"; a public form wants a domain with a dot in it.
  const schema = Yup.string()
    .trim()
    .matches(/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/, {
      message: t("Enter a valid email address."),
      excludeEmptyString: true,
    });
  return required ? schema.required(t("This field is required.")) : schema;
};

export const passwordSchema = (t: Translate, { min = 8 }: { min?: number } = {}) =>
  Yup.string()
    .required(t("This field is required."))
    .test(
      "strength",
      t("The password needs at least {{count}} characters, with a letter and a number.", { count: min }),
      (value) => !value || (value.length >= min && /\p{L}/u.test(value) && /\p{Nd}/u.test(value)),
    );

export const confirmPasswordSchema = (t: Translate, field = "password") =>
  Yup.string()
    .required(t("This field is required."))
    .oneOf([Yup.ref(field)], t("The passwords do not match."));

/** A name in Arabic letters; `minWords: 4` is the four-part legal name. */
export const arabicNameSchema = (
  t: Translate,
  { required = true, minWords = 1 }: { required?: boolean; minWords?: number } = {},
) => {
  const message =
    minWords > 1
      ? t("Enter at least {{count}} names in Arabic letters.", { count: minWords })
      : t("Use Arabic letters only.");
  const schema = Yup.string()
    .trim()
    .test("arabic-name", message, (value) => !value || isArabicName(value, minWords));
  return required ? schema.required(t("This field is required.")) : schema;
};

export const consentSchema = (t: Translate) =>
  Yup.boolean().required().oneOf([true], t("You must agree to continue."));

export const codeSchema = (t: Translate, { length = 6 }: { length?: number } = {}) =>
  Yup.string()
    .required(t("This field is required."))
    .test(
      "code",
      t("Enter the {{count}}-digit code.", { count: length }),
      (value) => !value || (onlyDigits(value).length === length && /^\d+$/.test(toLatinDigits(value))),
    );

export const fileSchema = (
  t: Translate,
  { required = true, accept = "", maxSizeMb = 5 }: { required?: boolean; accept?: string; maxSizeMb?: number } = {},
) => {
  const schema = Yup.mixed<File>()
    .nullable()
    .test("file-type", t("This file type is not accepted."), (file) => !file || matchesAccept(file, accept))
    .test(
      "file-size",
      t("The file is larger than {{size}} MB.", { size: maxSizeMb }),
      (file) => !file || file.size <= megabytes(maxSizeMb),
    );
  return required ? schema.required(t("This field is required.")) : schema;
};
