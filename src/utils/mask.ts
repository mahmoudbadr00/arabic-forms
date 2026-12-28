/**
 * Input masking.
 *
 * A mask is a string where `#` stands for one significant character and
 * anything else is a separator: "### ### ####". What counts as significant is
 * the caller's business, so the value handed in must already be clean.
 */

const SLOT = "#";

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

export function applyMask(value: string, mask: string): string {
  let output = "";
  let index = 0;

  for (const token of mask) {
    // Stops before a separator that nothing follows, so backspace never sticks.
    if (index >= value.length) break;
    output += token === SLOT ? value[index++] : token;
  }

  return output;
}

export function maskLength(mask: string): number {
  return mask.split(SLOT).length - 1;
}

/** Where the caret belongs so that `count` significant characters precede it. */
export function caretPosition(masked: string, count: number, clean: (text: string) => string): number {
  if (count <= 0) return 0;
  for (let index = 1; index <= masked.length; index += 1) {
    if (clean(masked.slice(0, index)).length >= count) return index;
  }
  return masked.length;
}
