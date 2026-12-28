import type { AnySchema } from "yup";

import * as yupEntry from "@/yup";

const t = yupEntry.createTranslator("en");

const errorOf = async (schema: AnySchema, value: unknown): Promise<string | null> => {
  try {
    await schema.validate(value);
    return null;
  } catch (error) {
    return (error as Error).message;
  }
};

it.each([
  ["phone", yupEntry.phoneSchema(t, { locale: "en" }), "01001234567", "0130123456", "The phone number is too short."],
  ["phone range", yupEntry.phoneSchema(t, { locale: "en" }), undefined, "01301234567", "This is not a mobile number in Egypt."],
  ["id", yupEntry.nationalIdSchema(t), "29001012112345", "290", "The ID number must be 14 digits."],
  ["omani id", yupEntry.nationalIdSchema(t, { country: "OM" }), "17988885", "1", "The ID number must be 8 / 9 digits."],
  ["iban", yupEntry.ibanSchema(t), "SA0380000000608010167519", "SA04", "The IBAN must be 24 characters."],
  ["iban country", yupEntry.ibanSchema(t, { countries: ["EG"] }), undefined, "SA0380000000608010167519", "Enter an IBAN that starts with one of: EG."],
  ["hijri", yupEntry.hijriDateSchema(t), "2024-03-11", "1445/09", "Enter a valid date."],
  ["hijri max", yupEntry.hijriDateSchema(t, { max: "2024-03-11" }), "2024-03-11", "2024-03-12", "The date must not be after \u20661445/09/01\u2069."],
  ["tax", yupEntry.taxNumberSchema(t), "123456789", "12", "The tax number is not valid."],
  ["register", yupEntry.saudiRegisterSchema(t), "1010123456", "12", "The commercial register must be 10 digits."],
  ["email", yupEntry.emailSchema(t), "a@b.co", "a@b", "Enter a valid email address."],
  ["code", yupEntry.codeSchema(t), "١٢٣٤٥٦", "123", "Enter the 6-digit code."],
  ["name", yupEntry.arabicNameSchema(t), "محمود", "Mahmoud", "Use Arabic letters only."],
  ["password", yupEntry.passwordSchema(t), "abcd1234", "abcdefgh", "The password needs at least 8 characters, with a letter and a number."],
  ["text", yupEntry.textSchema(t, { min: 3 }), "abc", "ab", "Enter at least 3 characters."],
])("%s", async (_, schema, good, bad, message) => {
  if (good) expect(await errorOf(schema, good)).toBeNull();
  expect(await errorOf(schema, bad)).toBe(message);
});

it("lets an optional field stay empty, and a required one not", async () => {
  expect(await errorOf(yupEntry.phoneSchema(t, { required: false }), "")).toBeNull();
  expect(await errorOf(yupEntry.phoneSchema(t), "")).toBe("This field is required.");
});

it("checks files by type and size", async () => {
  const schema = yupEntry.fileSchema(t, { accept: ".pdf,image/*", maxSizeMb: 1 });
  expect(await errorOf(schema, new File(["x"], "a.PDF"))).toBeNull();
  expect(await errorOf(schema, new File(["x"], "a.png", { type: "image/png" }))).toBeNull();
  expect(await errorOf(schema, new File(["x"], "a.exe"))).toBe("This file type is not accepted.");
  expect(await errorOf(schema, new File([new Uint8Array(1024 * 1024 + 1)], "a.pdf"))).toBe(
    "The file is larger than 1 MB.",
  );
  expect(await errorOf(schema, null)).toBe("This field is required.");
});
