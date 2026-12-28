import type { ibanFormats } from "../constants/ibanFormats";

export type IbanCountry = keyof typeof ibanFormats;

export interface IbanFormat {
  /** Total length, country code and check digits included. */
  length: number;
  /** The part after the check digits. */
  bban: RegExp;
  /** Characters of the BBAN that identify the bank. */
  bankCodeLength: number;
}

export type IbanError = "empty" | "country" | "length" | "format" | "checksum";

export type IbanResult =
  | { valid: true; error: null; value: string; country: IbanCountry; bankCode: string }
  | { valid: false; error: IbanError; value: string; country: IbanCountry | null; bankCode: null };
