import type { FieldDefinition } from "../interfaces/Form";

/** Trims text on the way out. Passwords are left alone: a space may be part of one. */
export function trimValues<Values extends object>(
  values: Values,
  fields: readonly FieldDefinition[],
): Values {
  const passwords = new Set(fields.filter((field) => field.type === "password").map((field) => field.name));
  return Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === "string" && !passwords.has(name) ? value.trim() : value,
    ]),
  ) as Values;
}
