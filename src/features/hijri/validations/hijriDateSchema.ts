import * as Yup from "yup";

import type { Translate } from "@/lib/i18n/interfaces/I18n";
import { isolateLtr } from "@/utils/bidi";
import { formatHijri } from "../utils/formatHijri";
import { isoToHijri } from "../utils/hijriCalendar";

export interface HijriDateSchemaOptions {
  required?: boolean;
  /** Earliest accepted date, Gregorian "YYYY-MM-DD". */
  min?: string;
  /** Latest accepted date, Gregorian "YYYY-MM-DD". */
  max?: string;
}

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

const hijriLabel = (iso: string): string => {
  const date = isoToHijri(iso);
  return isolateLtr(date ? formatHijri(date) : iso);
};

/** Validates what `HijriDateField` stores: a Gregorian ISO date within the Umm al-Qura tables. */
export const hijriDateSchema = (t: Translate, options: HijriDateSchemaOptions = {}) => {
  const { required = true, min, max } = options;
  const schema = Yup.string().test("hijri-date", (value, context) => {
    if (!value) return true;
    if (!isoToHijri(value)) return context.createError({ message: t("Enter a valid date.") });
    // ISO dates sort as text.
    if (min && value < min) {
      return context.createError({
        message: t("The date must not be before {{date}}.", { date: hijriLabel(min) }),
      });
    }
    if (max && value > max) {
      return context.createError({
        message: t("The date must not be after {{date}}.", { date: hijriLabel(max) }),
      });
    }
    return true;
  });
  return required ? schema.required(t("This field is required.")) : schema;
};
