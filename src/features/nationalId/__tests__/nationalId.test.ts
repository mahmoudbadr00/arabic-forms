import { countryCodes } from "@/constants/countries";
import { regions } from "@/features/regions/constants/regions";
import { egyptGovernorateCodes } from "../constants/egyptGovernorates";
import { formatNationalId, isValidNationalId, parseNationalId } from "../utils/parseNationalId";

const today = "2026-01-01";

describe("Egypt", () => {
  it("reads the birth date, governorate and gender", () => {
    expect(parseNationalId("29001012112345", "EG", { today })).toEqual({
      valid: true,
      error: null,
      country: "EG",
      value: "29001012112345",
      details: { birthDate: "1990-01-01", birthYear: 1990, governorate: "giza", gender: "female" },
    });
    expect(parseNationalId("30502290100017", "EG", { today })).toMatchObject({ error: "birth_date" });
    expect(parseNationalId("30402290100017", "EG", { today }).details).toMatchObject({
      birthDate: "2004-02-29",
      gender: "male",
      governorate: "cairo",
    });
  });

  it("reads Arabic digits and separators", () => {
    expect(isValidNationalId("٢ ٩٠٠١٠١ ٢١ ١٢٣٤٥", "EG", { today })).toBe(true);
  });

  it.each([
    ["", "empty"],
    ["2900101211234", "length"],
    ["19001012112345", "birth_date"],
    ["29013012112345", "birth_date"],
    ["32612312112345", "birth_date"],
    ["29001012012345", "governorate"],
  ])("refuses %j as %s", (input, error) => {
    expect(parseNationalId(input, "EG", { today })).toMatchObject({ valid: false, error });
  });

  it("maps every governorate code to a known region", () => {
    const known = new Set([...regions.EG.map((region) => region.code), "abroad"]);
    expect(Object.values(egyptGovernorateCodes).filter((code) => !known.has(code))).toEqual([]);
    expect(Object.keys(egyptGovernorateCodes)).toHaveLength(28);
  });
});

describe("Gulf", () => {
  it("Saudi Arabia: citizen or resident, with Luhn", () => {
    expect(parseNationalId("1000000008", "SA").details).toEqual({ holder: "citizen" });
    expect(parseNationalId("2000000006", "SA").details).toEqual({ holder: "resident" });
    expect(parseNationalId("1000000009", "SA")).toMatchObject({ error: "checksum" });
    expect(parseNationalId("3000000004", "SA")).toMatchObject({ error: "format" });
  });

  it("Emirates: reports the check digit, and enforces it only when asked", () => {
    const failing = "784199012345678";
    const passing = Array.from({ length: 10 }, (_, digit) => `78419901234567${digit}`).find(
      (id) => parseNationalId(id, "AE", { strictChecksum: true }).valid,
    )!;
    expect(parseNationalId(passing, "AE").details).toEqual({ checksumValid: true });
    expect(passing).not.toBe(failing);
    expect(parseNationalId(failing, "AE").details).toEqual({ checksumValid: false });
    expect(parseNationalId(failing, "AE", { strictChecksum: true })).toMatchObject({ error: "checksum" });
    expect(parseNationalId("123199012345678", "AE")).toMatchObject({ error: "format" });
  });

  it("Kuwait: the published example passes and the published counter-example does not", () => {
    expect(parseNationalId("282040701483", "KW").details).toEqual({
      birthDate: "1982-04-07",
      birthYear: 1982,
    });
    expect(isValidNationalId("289332013455", "KW")).toBe(false);
    expect(parseNationalId("282040701484", "KW")).toMatchObject({ error: "checksum" });
  });

  it("Qatar: birth year and nationality", () => {
    expect(parseNationalId("28463412345", "QA", { today }).details).toEqual({
      birthYear: 1984,
      nationalityCode: "634",
    });
    expect(parseNationalId("39963412345", "QA", { today })).toMatchObject({ error: "birth_date" });
  });

  it("Bahrain and Oman: length", () => {
    expect(isValidNationalId("900101234", "BH")).toBe(true);
    expect(isValidNationalId("90010123", "BH")).toBe(false);
    expect(isValidNationalId("17988885", "OM")).toBe(true);
    expect(isValidNationalId("105400964", "OM")).toBe(true);
    expect(isValidNationalId("1234567", "OM")).toBe(false);
  });
});

it("formats with the country's mask", () => {
  expect(formatNationalId("784199012345678", "AE")).toBe("784-1990-1234567-8");
  expect(formatNationalId("29001012112345", "EG")).toBe("2 900101 21 12345");
});

it("keeps region codes unique inside each country", () => {
  for (const country of countryCodes) {
    const codes = regions[country].map((region) => region.code);
    expect(new Set(codes).size).toBe(codes.length);
  }
});
