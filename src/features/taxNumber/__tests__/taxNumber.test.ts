import { isValidTaxNumber } from "../utils/validateTaxNumber";

it.each([
  ["123-456-789", "EG", true],
  ["١٢٣٤٥٦٧٨٩", "EG", true],
  ["12345678", "EG", false],
  ["300012345600003", "SA", true],
  ["300012345600001", "SA", false],
  ["100123456700003", "AE", true],
  ["10012345670000", "AE", false],
] as const)("%s in %s is %s", (input, country, expected) => {
  expect(isValidTaxNumber(input, country)).toBe(expected);
});
