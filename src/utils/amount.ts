import { toLatinDigits } from "./digits";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** "١٬٢٥٠٫٥" or "1,250.5" to "1250.5"; null when it cannot be an amount. */
export function cleanAmount(input: string): string | null {
  const text = toLatinDigits(input).replace(/[,٬\s]/g, "").replace(/٫/g, ".");
  return /^\d*\.?\d*$/.test(text) ? text : null;
}

export function formatAmount(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 3 });
}
