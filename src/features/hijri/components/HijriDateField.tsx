import { useEffect, useRef, useState } from "react";

import FieldShell from "@/components/FieldShell";
import { CalendarIcon } from "@/components/Icons";
import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import { useMaskedInput } from "@/hooks/useMaskedInput";
import type { Locale } from "@/interfaces/Common";
import { onlyDigits } from "@/utils/digits";
import { isIsoDate } from "@/utils/isoDate";
import { applyMask } from "@/utils/mask";
import type { HijriDateFieldProps } from "../interfaces/HijriProps";
import { formatHijri, parseHijri } from "../utils/formatHijri";
import { hijriToIso, isoToHijri } from "../utils/hijriCalendar";
import HijriCalendar from "./HijriCalendar";

const MASK = "####/##/##";

const formatDigits = (digits: string): string => applyMask(digits, MASK);

/** A finished date is stored as ISO; an unfinished one as typed, so validation can flag it. */
const toValue = (digits: string): string => {
  const date = parseHijri(digits);
  return (date && hijriToIso(date)) ?? formatDigits(digits);
};

const toDigits = (value: string): string => {
  const date = isIsoDate(value) ? isoToHijri(value) : null;
  return onlyDigits(date ? formatHijri(date) : value);
};

const gregorianLabel = (iso: string, locale: Locale): string =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-ca-gregory-nu-latn" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(iso));

/**
 * Typed or picked in Hijri, stored as a Gregorian "YYYY-MM-DD" string, which
 * is what databases sort and backends expect.
 */
export default function HijriDateField(props: HijriDateFieldProps) {
  const { name, min, max, label, required, hint, className, disabled, placeholder } = props;
  const { t, locale } = useArabicForms();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  const field = useField<string>(props);
  const value = field.value ?? "";
  const iso = isoToHijri(value) ? value : null;

  const input = useMaskedInput({
    value: toDigits(value),
    clean: onlyDigits,
    format: formatDigits,
    maxLength: 8,
    onChange: (digits) => field.setValue(toValue(digits)),
  });

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  /**
   * --------------------------------------------------
   *  Mutations
   * --------------------------------------------------
   */
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <FieldShell
      control={field}
      label={label}
      required={required}
      hint={hint ?? (iso ? gregorianLabel(iso, locale) : undefined)}
      className={className}
    >
      <div ref={container} className="af-popover-anchor">
        <div className="af-group" dir="ltr">
          <input
            {...input}
            id={field.id}
            name={name}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            placeholder={placeholder ?? "1445/09/01"}
            className="af-group__input af-input--ltr"
            onBlur={field.touch}
            {...field.aria}
          />
          <button
            ref={trigger}
            type="button"
            className="af-icon-button"
            disabled={disabled}
            aria-label={t("Open the calendar")}
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => setOpen((current) => !current)}
          >
            <CalendarIcon />
          </button>
        </div>
        {open && (
          <HijriCalendar
            value={iso}
            min={min}
            max={max}
            onSelect={(next) => {
              field.setValue(next);
              close();
            }}
            onClose={close}
          />
        )}
      </div>
    </FieldShell>
  );
}
