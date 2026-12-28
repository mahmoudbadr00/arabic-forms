import { createContext, useContext, useMemo } from "react";

import { createTranslator, localeDirection } from "@/lib/i18n/createTranslator";
import type { ArabicFormsContextValue, ArabicFormsProviderProps } from "./interfaces/ArabicFormsContext";

/** Arabic and Egypt out of the box, so the provider is optional. */
const ArabicFormsContext = createContext<ArabicFormsContextValue>({
  locale: "ar",
  dir: "rtl",
  country: "EG",
  t: createTranslator("ar"),
});

export default function ArabicFormsProvider({
  locale = "ar",
  country = "EG",
  messages,
  children,
}: ArabicFormsProviderProps) {
  const value = useMemo<ArabicFormsContextValue>(
    () => ({
      locale,
      dir: localeDirection(locale),
      country,
      t: createTranslator(locale, messages),
    }),
    [locale, country, messages],
  );

  return <ArabicFormsContext.Provider value={value}>{children}</ArabicFormsContext.Provider>;
}

export function useArabicForms(): ArabicFormsContextValue {
  return useContext(ArabicFormsContext);
}
