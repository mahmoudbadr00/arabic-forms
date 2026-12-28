import { toLatinDigits } from "./digits";
import { stripInvisibleMarks } from "./bidi";

// Harakat, superscript alef and tatweel: decoration, never meaning, in a search.
const decoration = /[\u064b-\u065f\u0670\u0640]/g;

const arabicWord = /^(?:[\u0621-\u063a\u0641-\u064a\u0671]|[\u064b-\u0652\u0670])+$/;

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** Folds spelling variants so "أحمد" matches "احمد" and "فاطمة" matches "فاطمه". */
export function normalizeArabic(text: string): string {
  return toLatinDigits(stripInvisibleMarks(text))
    .replace(decoration, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** A name written in Arabic letters, with at least `minWords` parts. */
export function isArabicName(text: string, minWords = 1): boolean {
  const words = stripInvisibleMarks(text).trim().split(/\s+/);
  return words.length >= minWords && words.every((word) => arabicWord.test(word));
}
