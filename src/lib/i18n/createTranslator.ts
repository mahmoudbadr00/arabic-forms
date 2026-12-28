import type { Direction, Locale } from "@/interfaces/Common";
import type { MessageOverrides, Translate } from "./interfaces/I18n";
import { ar } from "./messages/ar";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export function localeDirection(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Resolves a sentence (override, then locale, then English) and fills its `{{slots}}`. */
export function createTranslator(locale: Locale, overrides: MessageOverrides = {}): Translate {
  return (key, params) => {
    const message = overrides[key] ?? (locale === "ar" ? ar[key] : key);
    if (!params) return message;
    return message.replace(/\{\{(\w+)\}\}/g, (slot, name: string) =>
      name in params ? String(params[name]) : slot,
    );
  };
}
