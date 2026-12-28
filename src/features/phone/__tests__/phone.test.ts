import { formatPhone } from "../utils/formatPhone";
import { getEgyptianCarrier, isValidPhone, parsePhone } from "../utils/parsePhone";

describe("parsePhone", () => {
  it.each([
    ["01001234567"],
    ["0100 123 4567"],
    ["٠١٠٠١٢٣٤٥٦٧"],
    ["۰۱۰۰۱۲۳۴۵۶۷"],
    ["+20 100 123 4567"],
    ["+2 01001234567"],
    ["00201001234567"],
    ["201001234567"],
    ["1001234567"],
    ["\u202a+20 100-123-4567\u202c"],
  ])("reads %s as one Egyptian number", (input) => {
    expect(parsePhone(input, "EG")).toEqual({
      valid: true,
      error: null,
      country: "EG",
      national: "1001234567",
      e164: "+201001234567",
    });
  });

  it.each([
    ["0501234567", "SA", "+966501234567"],
    ["0501234567", "AE", "+971501234567"],
    ["50012345", "KW", "+96550012345"],
    ["33123456", "QA", "+97433123456"],
    ["36001234", "BH", "+97336001234"],
    ["92123456", "OM", "+96892123456"],
  ] as const)("reads %s in %s", (input, country, e164) => {
    expect(parsePhone(input, country)).toMatchObject({ valid: true, e164 });
  });

  it("lets an explicit dial code win over the default country", () => {
    expect(parsePhone("+966 50 123 4567", "EG")).toMatchObject({ valid: true, country: "SA" });
  });

  it.each([
    ["", "EG", "empty"],
    ["+20", "EG", "empty"],
    ["0100123456", "EG", "too_short"],
    ["010012345678", "EG", "too_long"],
    ["01301234567", "EG", "invalid_prefix"],
    ["0212345678", "EG", "too_short"],
    ["+1 202 555 0123", "EG", "unknown_country"],
  ] as const)("refuses %j in %s as %s", (input, country, error) => {
    expect(parsePhone(input, country)).toMatchObject({ valid: false, error, e164: null });
  });

  it("does not guess a country when none is given", () => {
    expect(parsePhone("01001234567")).toMatchObject({ valid: false, error: "unknown_country" });
    expect(isValidPhone("+201001234567")).toBe(true);
  });
});

describe("formatPhone", () => {
  it("formats every style", () => {
    expect(formatPhone("+201001234567")).toBe("+20 100 123 4567");
    expect(formatPhone("+201001234567", { format: "national" })).toBe("0100 123 4567");
    expect(formatPhone("0100 123 4567", { country: "EG", format: "e164" })).toBe("+201001234567");
    expect(formatPhone("+96550012345", { format: "national" })).toBe("5001 2345");
  });

  it("returns an invalid number untouched", () => {
    expect(formatPhone("abc")).toBe("abc");
  });
});

describe("getEgyptianCarrier", () => {
  it("maps the prefix, and only for Egypt", () => {
    expect(getEgyptianCarrier("01001234567")).toBe("vodafone");
    expect(getEgyptianCarrier("01501234567")).toBe("we");
    expect(getEgyptianCarrier("+966501234567")).toBeNull();
  });
});
