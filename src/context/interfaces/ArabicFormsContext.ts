import type { ReactNode } from "react";
import type { CountryCode, Direction, Locale } from "@/interfaces/Common";
import type { MessageOverrides, Translate } from "@/lib/i18n/interfaces/I18n";

export interface ArabicFormsContextValue {
  locale: Locale;
  dir: Direction;
  /** Default country of phone, ID, IBAN and region fields. */
  country: CountryCode;
  t: Translate;
}

export interface ArabicFormsProviderProps {
  locale?: Locale;
  country?: CountryCode;
  /** Replaces any of the library's sentences, keyed by the English one. Keep the object stable. */
  messages?: MessageOverrides;
  children: ReactNode;
}
