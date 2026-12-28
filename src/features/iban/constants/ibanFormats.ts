import type { IbanFormat } from "../interfaces/Iban";

/** Arab-market entries of the SWIFT IBAN registry. */
export const ibanFormats = {
  EG: { length: 29, bban: /^\d{25}$/, bankCodeLength: 4 },
  SA: { length: 24, bban: /^\d{2}[A-Z0-9]{18}$/, bankCodeLength: 2 },
  AE: { length: 23, bban: /^\d{19}$/, bankCodeLength: 3 },
  KW: { length: 30, bban: /^[A-Z]{4}[A-Z0-9]{22}$/, bankCodeLength: 4 },
  QA: { length: 29, bban: /^[A-Z]{4}[A-Z0-9]{21}$/, bankCodeLength: 4 },
  BH: { length: 22, bban: /^[A-Z]{4}[A-Z0-9]{14}$/, bankCodeLength: 4 },
  OM: { length: 23, bban: /^\d{3}[A-Z0-9]{16}$/, bankCodeLength: 3 },
  JO: { length: 30, bban: /^[A-Z]{4}\d{4}[A-Z0-9]{18}$/, bankCodeLength: 4 },
  LB: { length: 28, bban: /^\d{4}[A-Z0-9]{20}$/, bankCodeLength: 4 },
  IQ: { length: 23, bban: /^[A-Z]{4}\d{15}$/, bankCodeLength: 4 },
  PS: { length: 29, bban: /^[A-Z]{4}[A-Z0-9]{21}$/, bankCodeLength: 4 },
} as const satisfies Record<string, IbanFormat>;
