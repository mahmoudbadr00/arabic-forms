import parseWithLibphonenumber from "libphonenumber-js/max";

import { countryCodes } from "@/constants/countries";
import { phoneCountries } from "../constants/phoneCountries";
import { parsePhone } from "../utils/parsePhone";

/**
 * Google's libphonenumber is the reference for allocated ranges. Every
 * four-digit head of every country is tried, so a range that opens or closes
 * upstream fails here after a dependency update.
 */
describe.each(countryCodes)("%s mobile ranges", (code) => {
  const { dialCode, length } = phoneCountries[code];
  const refused: string[] = [];
  const oursByPrefix = new Set<string>();
  const theirsByPrefix = new Set<string>();

  beforeAll(() => {
    for (let head = 1000; head < 10000; head += 1) {
      const e164 = `+${dialCode}${head}${"1".repeat(length - 4)}`;
      const reference = parseWithLibphonenumber(e164);
      const theirs = reference?.isValid() === true && /MOBILE/.test(reference.getType() ?? "");
      const ours = parsePhone(e164).valid;
      const prefix = String(head).slice(0, 2);

      if (ours) oursByPrefix.add(prefix);
      if (theirs) theirsByPrefix.add(prefix);
      // Oman's 1505 block is listed as mobile but is not a subscriber range.
      if (theirs && !ours && !(code === "OM" && head === 1505)) refused.push(e164);
    }
  });

  it("never refuses a number libphonenumber accepts", () => {
    expect(refused).toEqual([]);
  });

  it("accepts no two-digit prefix that has no mobile range at all", () => {
    expect([...oursByPrefix].filter((prefix) => !theirsByPrefix.has(prefix))).toEqual([]);
  });
});
