import { useMemo } from "react";

import { useArabicForms } from "@/context/ArabicFormsProvider";
import type { FormFactory, ReadyFormProps } from "../interfaces/Form";
import ArabicForm from "./ArabicForm";

/** Turns a definition factory into a component that follows the provider's locale and country. */
export function createReadyForm<Values extends object>(displayName: string, factory: FormFactory<Values>) {
  function ReadyForm({ country: ownCountry, ...props }: ReadyFormProps<Values>) {
    const { t, locale, country: defaultCountry } = useArabicForms();
    const country = ownCountry ?? defaultCountry;
    const definition = useMemo(() => factory({ t, locale, country }), [t, locale, country]);
    return <ArabicForm {...props} definition={definition} />;
  }

  ReadyForm.displayName = displayName;
  return ReadyForm;
}
