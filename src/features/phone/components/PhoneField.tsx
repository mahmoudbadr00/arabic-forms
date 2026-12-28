import { useState } from "react";

import FieldShell from "@/components/FieldShell";
import { countryCodes, countryNames } from "@/constants/countries";
import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import { useMaskedInput } from "@/hooks/useMaskedInput";
import type { CountryCode } from "@/interfaces/Common";
import type { FieldProps } from "@/interfaces/Fields";
import { onlyDigits, toLatinDigits } from "@/utils/digits";
import { phoneCountries } from "../constants/phoneCountries";
import { maskNationalNumber } from "../utils/formatPhone";
import { splitPhone } from "../utils/parsePhone";

export interface PhoneFieldProps extends FieldProps<string> {
  /** Country selected at first. Defaults to the provider's. */
  country?: CountryCode;
  /** Countries offered; a single one hides the picker. */
  countries?: readonly CountryCode[];
}

/** What the user sees: digits as typed, trunk "0" included. */
interface Draft {
  country: CountryCode;
  digits: string;
}

const toValue = ({ country, digits }: Draft): string => {
  const { dialCode, trunkPrefix } = phoneCountries[country];
  const national = trunkPrefix && digits.startsWith(trunkPrefix) ? digits.slice(1) : digits;
  return national ? `+${dialCode}${national}` : "";
};

const toDraft = (value: string, fallback: CountryCode): Draft => {
  const { country, national } = splitPhone(value, fallback);
  const known = country ?? fallback;
  return { country: known, digits: national ? phoneCountries[known].trunkPrefix + national : "" };
};

/** Stores E.164 ("+201001234567") while showing the number the way it is written locally. */
export default function PhoneField(props: PhoneFieldProps) {
  const { name, countries = countryCodes, label, required, hint, className, disabled } = props;
  const context = useArabicForms();
  const { t, locale } = context;
  const field = useField<string>(props);

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  const preferred = props.country ?? context.country;
  const initialCountry = countries.includes(preferred) ? preferred : (countries[0] ?? preferred);
  const value = field.value ?? "";

  const [draft, setDraft] = useState<Draft>(() => toDraft(value, initialCountry));
  // The value changed from outside (a reset, a loaded record): follow it.
  const current = toValue(draft) === value ? draft : toDraft(value, draft.country);

  const { dialCode, trunkPrefix, length, example } = phoneCountries[current.country];
  const maxLength = length + trunkPrefix.length;

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const update = (next: Draft) => {
    setDraft(next);
    field.setValue(toValue(next));
  };

  const handleDigits = (digits: string) => {
    const hasTrunk = trunkPrefix !== "" && digits.startsWith(trunkPrefix);
    update({ ...current, digits: digits.slice(0, hasTrunk ? maxLength : length) });
  };

  /** A pasted or autofilled number that carries its own dial code. */
  const interceptInternational = (raw: string): boolean => {
    const digits = onlyDigits(raw);
    const explicit = toLatinDigits(raw).trim().startsWith("+") || digits.startsWith("00");
    if (!explicit && digits.length <= maxLength) return false;

    const { country, national } = splitPhone(raw, current.country);
    if (!country || !countries.includes(country) || !national) return false;
    if (national.length > phoneCountries[country].length) return false;

    update({ country, digits: phoneCountries[country].trunkPrefix + national });
    return true;
  };

  const input = useMaskedInput({
    value: current.digits,
    clean: onlyDigits,
    format: (digits) => maskNationalNumber(digits, current.country),
    maxLength,
    onChange: handleDigits,
    intercept: interceptInternational,
  });

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <div className="af-group" dir="ltr">
        <span className="af-dial">
          <span aria-hidden={countries.length > 1}>+{dialCode}</span>
          {countries.length > 1 && (
            <select
              aria-label={t("Country code")}
              value={current.country}
              disabled={disabled}
              className="af-dial__select"
              dir={context.dir}
              onChange={(event) => update({ ...current, country: event.target.value as CountryCode })}
            >
              {countries.map((code) => (
                <option key={code} value={code}>
                  {countryNames[code][locale]} ({phoneCountries[code].dialCode})
                </option>
              ))}
            </select>
          )}
        </span>
        <input
          {...input}
          id={field.id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete={props.autoComplete ?? "tel"}
          disabled={disabled}
          placeholder={props.placeholder ?? maskNationalNumber(trunkPrefix + example, current.country)}
          className="af-group__input af-input--ltr"
          onBlur={field.touch}
          {...field.aria}
        />
      </div>
    </FieldShell>
  );
}
