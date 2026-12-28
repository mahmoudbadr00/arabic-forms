/**
 * Digit normalisation.
 *
 * An Arabic keyboard types ٠-٩ and a Persian one ۰-۹. `\d` matches neither, so
 * every validator in this library reads its input through here first.
 */

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** Both blocks put the digit's value in the low four bits of its code point. */
export function toLatinDigits(text: string): string {
  return text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
    String(digit.charCodeAt(0) & 0xf),
  );
}

export function toArabicDigits(text: string | number): string {
  return String(text).replace(/[0-9]/g, (digit) => String.fromCharCode(0x0660 + Number(digit)));
}

/** Latin digits only; everything else is dropped. */
export function onlyDigits(text: string): string {
  return toLatinDigits(text).replace(/\D/g, "");
}
