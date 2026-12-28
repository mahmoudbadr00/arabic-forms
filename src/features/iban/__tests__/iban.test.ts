import { cleanIban, formatIban, isValidIban, parseIban } from "../utils/parseIban";

/** The example of each country in the SWIFT IBAN registry. */
const registryExamples = [
  "EG380019000500000000263180002",
  "SA0380000000608010167519",
  "AE070331234567890123456",
  "KW81CBKU0000000000001234560101",
  "QA58DOHB00001234567890ABCDEFG",
  "BH67BMAG00001299123456",
  "OM810180000001299123456",
  "JO94CBJO0010000000000131000302",
  "LB62099900000001001901229114",
  "IQ98NBIQ850123456789012",
  "PS92PALS000000000400123456702",
];

describe("parseIban", () => {
  it.each(registryExamples)("accepts the registry example %s", (iban) => {
    expect(parseIban(iban)).toMatchObject({ valid: true, value: iban, country: iban.slice(0, 2) });
  });

  it.each(registryExamples)("catches every single-digit typo in %s", (iban) => {
    for (let index = 2; index < iban.length; index += 1) {
      const char = iban.charAt(index);
      if (!/\d/.test(char)) continue;
      const typo = iban.slice(0, index) + ((Number(char) + 1) % 10) + iban.slice(index + 1);
      expect(isValidIban(typo)).toBe(false);
    }
  });

  it("reads spaces, lower case and Arabic digits", () => {
    expect(isValidIban("sa03 8000 0000 6080 1016 7519")).toBe(true);
    expect(isValidIban("SA٠٣ ٨٠٠٠ ٠٠٠٠ ٦٠٨٠ ١٠١٦ ٧٥١٩")).toBe(true);
  });

  it("extracts the bank code", () => {
    expect(parseIban("SA0380000000608010167519")).toMatchObject({ bankCode: "80" });
    expect(parseIban("KW81CBKU0000000000001234560101")).toMatchObject({ bankCode: "CBKU" });
  });

  it.each([
    ["", "empty"],
    ["GB82WEST12345698765432", "country"],
    ["SA03800000006080101675", "length"],
    ["EG38001900050000000026318000A", "format"],
    ["SA0480000000608010167519", "checksum"],
  ])("refuses %j as %s", (input, error) => {
    expect(parseIban(input)).toMatchObject({ valid: false, error });
  });

  it("limits the accepted countries", () => {
    expect(parseIban(registryExamples[0]!, { countries: ["SA"] })).toMatchObject({ error: "country" });
  });
});

describe("formatting", () => {
  it("groups by four without a trailing space, and round-trips", () => {
    expect(formatIban("SA0380000000608010167519")).toBe("SA03 8000 0000 6080 1016 7519");
    expect(cleanIban(formatIban("AE070331234567890123456"))).toBe("AE070331234567890123456");
  });
});
