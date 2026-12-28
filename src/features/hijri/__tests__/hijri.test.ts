import { formatHijri, parseHijri } from "../utils/formatHijri";
import {
  addHijriMonths,
  hijriMonthLength,
  hijriToIso,
  isoToHijri,
  isValidHijriDate,
} from "../utils/hijriCalendar";

describe("conversion", () => {
  it.each([
    ["2024-03-11", { year: 1445, month: 9, day: 1 }],
    ["2023-07-19", { year: 1445, month: 1, day: 1 }],
    ["1900-04-30", { year: 1318, month: 1, day: 1 }],
  ])("%s", (iso, hijri) => {
    expect(isoToHijri(iso)).toEqual(hijri);
    expect(hijriToIso(hijri)).toBe(iso);
  });

  it("returns null outside the published tables instead of guessing", () => {
    expect(isoToHijri("1900-04-29")).toBeNull();
    expect(isoToHijri("2077-11-16")).not.toBeNull();
    expect(isoToHijri("2077-11-17")).toBeNull();
    expect(hijriToIso({ year: 1501, month: 1, day: 1 })).toBeNull();
  });

  it("refuses dates that do not exist", () => {
    expect(isoToHijri("2024-02-30")).toBeNull();
    expect(isValidHijriDate({ year: 1445, month: 13, day: 1 })).toBe(false);
    expect(isValidHijriDate({ year: 1445, month: 1, day: 31 })).toBe(false);
    expect(isValidHijriDate({ year: 1445, month: 1.5, day: 1 })).toBe(false);
  });
});

describe("addHijriMonths", () => {
  it("crosses years both ways", () => {
    expect(addHijriMonths({ year: 1445, month: 12, day: 5 }, 1)).toEqual({ year: 1446, month: 1, day: 5 });
    expect(addHijriMonths({ year: 1446, month: 1, day: 5 }, -1)).toEqual({ year: 1445, month: 12, day: 5 });
  });

  it("clamps the day and stops at the tables' edge", () => {
    const month = Array.from({ length: 11 }, (_, index) => index + 1).find(
      (value) => hijriMonthLength(1445, value) === 30 && hijriMonthLength(1445, value + 1) === 29,
    )!;
    expect(addHijriMonths({ year: 1445, month, day: 30 }, 1)?.day).toBe(29);
    expect(addHijriMonths({ year: 1500, month: 12, day: 1 }, 1)).toBeNull();
  });
});

describe("text", () => {
  const ramadan = { year: 1445, month: 9, day: 1 };

  it("formats", () => {
    expect(formatHijri(ramadan)).toBe("1445/09/01");
    expect(formatHijri(ramadan, { style: "long" })).toBe("1 رمضان 1445 هـ");
    expect(formatHijri(ramadan, { style: "long", locale: "en" })).toBe("1 Ramadan 1445 AH");
    expect(formatHijri(ramadan, { arabicDigits: true })).toBe("١٤٤٥/٠٩/٠١");
  });

  it.each(["1445/9/1", "1445-09-01", "14450901", "١٤٤٥/٠٩/٠١"])("parses %s", (input) => {
    expect(parseHijri(input)).toEqual(ramadan);
  });

  it.each(["", "1445/9", "1/9/1445", "1445/13/01", "abc"])("refuses %j", (input) => {
    expect(parseHijri(input)).toBeNull();
  });
});
