import { isArabicName, normalizeArabic } from "../arabicText";
import { isolateLtr, stripInvisibleMarks } from "../bidi";
import { onlyDigits, toArabicDigits, toLatinDigits } from "../digits";
import { epochDayToIso, isIsoDate, isoToEpochDay, todayIso } from "../isoDate";
import { applyMask, caretPosition, maskLength } from "../mask";

describe("digits", () => {
  it("converts both Arabic blocks, both ways", () => {
    expect(toLatinDigits("٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789 0123456789");
    expect(toArabicDigits("0123456789")).toBe("٠١٢٣٤٥٦٧٨٩");
    expect(onlyDigits("رقم ٠١٠-12")).toBe("01012");
  });
});

describe("bidi", () => {
  it("isolates and strips", () => {
    expect(stripInvisibleMarks(isolateLtr("+20"))).toBe("+20");
    expect(isolateLtr("")).toBe("");
  });
});

describe("Arabic text", () => {
  it("folds spelling variants", () => {
    expect(normalizeArabic("  أَحْمَد   فاطمة  ")).toBe("احمد فاطمه");
    expect(normalizeArabic("مصطفى")).toBe(normalizeArabic("مصطفي"));
  });

  it("checks names", () => {
    expect(isArabicName("محمود تامر بدر أحمد", 4)).toBe(true);
    expect(isArabicName("محمود بدر", 4)).toBe(false);
    expect(isArabicName("Mahmoud")).toBe(false);
    expect(isArabicName("محمود٣")).toBe(false);
    expect(isArabicName("محمد،")).toBe(false);
    expect(isArabicName("")).toBe(false);
  });
});

describe("mask", () => {
  it("never leaves a trailing separator", () => {
    expect(applyMask("100", "### ### ####")).toBe("100");
    expect(applyMask("1001", "### ### ####")).toBe("100 1");
    expect(applyMask("", "###")).toBe("");
    expect(maskLength("### ### ####")).toBe(10);
  });

  it("keeps the caret after the same digit", () => {
    expect(caretPosition("100 123", 3, onlyDigits)).toBe(3);
    expect(caretPosition("100 123", 4, onlyDigits)).toBe(5);
    expect(caretPosition("100", 9, onlyDigits)).toBe(3);
  });
});

describe("ISO dates", () => {
  it("knows which dates exist", () => {
    expect(isIsoDate("2024-02-29")).toBe(true);
    expect(isIsoDate("2023-02-29")).toBe(false);
    expect(isIsoDate("2023-13-01")).toBe(false);
    expect(isIsoDate("0050-01-01")).toBe(true);
    expect(epochDayToIso(isoToEpochDay("1999-12-31")!)).toBe("1999-12-31");
  });

  it("uses the local calendar day", () => {
    expect(todayIso(new Date(2026, 0, 5, 0, 30))).toBe("2026-01-05");
  });
});
