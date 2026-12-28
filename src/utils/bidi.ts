/**
 * Bidirectional text helpers.
 *
 * "+20 100 123 4567" inside an Arabic sentence is reordered by the browser
 * unless it is isolated. Text copied out of such a page also carries invisible
 * marks that break a naive validator.
 */

const LRI = "\u2066";
const PDI = "\u2069";

// ALM, LRM/RLM, embeddings/overrides, isolates, zero-width joiners, BOM.
const invisibleMarks = /[\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

/** Keeps a number readable left-to-right inside right-to-left text. */
export function isolateLtr(text: string): string {
  return text ? `${LRI}${text}${PDI}` : "";
}

export function stripInvisibleMarks(text: string): string {
  return text.replace(invisibleMarks, "");
}
