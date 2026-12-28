import { useState } from "react";

import { currencies } from "@/constants/currencies";
import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import { cleanAmount, formatAmount } from "@/utils/amount";
import FieldShell from "./FieldShell";

export interface AmountFieldProps extends FieldProps<number | ""> {
  /** Defaults to the currency of the provider's country. */
  currency?: string;
}

/** Plain digits while typing, grouped once the field is left. Stores a number, or "" when empty. */
export default function AmountField(props: AmountFieldProps) {
  const { name, label, required, hint, className, disabled, placeholder } = props;
  const { country, locale } = useArabicForms();
  const field = useField<number | "">(props);
  const [draft, setDraft] = useState<string | null>(null);

  const stored = typeof field.value === "number" ? field.value : null;

  const handleChange = (raw: string) => {
    const text = cleanAmount(raw);
    if (text === null) return;
    setDraft(text);
    field.setValue(/\d/.test(text) ? Number(text) : "");
  };

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <div className="af-group" dir="ltr">
        <input
          id={field.id}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={draft ?? (stored === null ? "" : formatAmount(stored))}
          disabled={disabled}
          placeholder={placeholder}
          className="af-group__input af-input--ltr"
          onFocus={() => setDraft(stored === null ? "" : String(stored))}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={() => {
            setDraft(null);
            field.touch();
          }}
          {...field.aria}
        />
        <span className="af-group__addon">{props.currency ?? currencies[country][locale]}</span>
      </div>
    </FieldShell>
  );
}
