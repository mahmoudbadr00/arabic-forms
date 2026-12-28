import type { FormFailure } from "../interfaces/Form";

/**
 * Backend validation errors → form field errors.
 *
 * A message belongs under the input that caused it. Whatever no input can hold
 * is handed back, so nothing the server said is dropped.
 */

export interface MappedErrors {
  /** Form field → message. */
  fields: Record<string, string>;
  unmapped: string[];
}

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

const toCamelCase = (key: string): string =>
  key.replace(/[_-]+([a-zA-Z0-9])/g, (_, letter: string) => letter.toUpperCase());

/** `files.0` and `files` both belong to the one `files` control. */
const resolveField = (
  key: string,
  names: readonly string[],
  map: Readonly<Record<string, string>>,
): string | null => {
  const root = key.split(".")[0] ?? key;
  return [map[key], map[root], root, toCamelCase(root)].find((name) => name && names.includes(name)) ?? null;
};

export function mapFieldErrors(
  errors: FormFailure["errors"],
  names: readonly string[],
  map: Readonly<Record<string, string>> = {},
): MappedErrors {
  const mapped: MappedErrors = { fields: {}, unmapped: [] };

  for (const [key, value] of Object.entries(errors ?? {})) {
    const message = (typeof value === "string" ? [value] : value).filter(Boolean).join(" ");
    if (!message) continue;

    const field = resolveField(key, names, map);
    if (field) mapped.fields[field] = [mapped.fields[field], message].filter(Boolean).join(" ");
    else mapped.unmapped.push(message);
  }

  return mapped;
}

/** What is left to say outside the fields, or null when they already say it all. */
export function generalMessage(failure: FormFailure, mapped: MappedErrors): string | null {
  if (mapped.unmapped.length > 0) return mapped.unmapped.join(" ");
  return Object.keys(mapped.fields).length > 0 ? null : failure.message;
}
