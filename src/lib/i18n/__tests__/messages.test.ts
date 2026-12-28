import { createTranslator } from "../createTranslator";
import { ar } from "../messages/ar";
import { messageKeys } from "../messages/en";

const slots = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort();

it("keeps every slot of the source sentence in Arabic, and lists no key twice", () => {
  expect(messageKeys.filter((key) => slots(key).join() !== slots(ar[key]).join())).toEqual([]);
  expect(new Set(messageKeys).size).toBe(messageKeys.length);
});

it("prefers an override, and leaves unknown slots alone", () => {
  expect(createTranslator("ar", { Save: "احفظ" })("Save")).toBe("احفظ");
  expect(createTranslator("en")("Digit {{position}}", { position: 3 })).toBe("Digit 3");
  expect(createTranslator("en")("Digit {{position}}", {})).toBe("Digit {{position}}");
});
