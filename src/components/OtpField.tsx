import { useEffect, useRef, type KeyboardEvent } from "react";

import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import { onlyDigits } from "@/utils/digits";
import FieldShell from "./FieldShell";

export interface OtpFieldProps extends FieldProps<string> {
  length?: number;
}

/** One box per digit. The value never has gaps, so it is always a prefix of the code. */
export default function OtpField(props: OtpFieldProps) {
  const { name, length = 6, label, required, hint, className, disabled } = props;
  const { t } = useArabicForms();
  const field = useField<string>(props);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  const value = onlyDigits(field.value ?? "").slice(0, length);
  // Focus moves before the new value renders, so the focus guard reads this.
  const filled = useRef(value.length);

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const focusBox = (index: number) => boxes.current[Math.max(0, Math.min(index, length - 1))]?.focus();

  const store = (next: string) => {
    filled.current = next.length;
    field.setValue(next);
  };

  const write = (index: number, raw: string) => {
    const digits = onlyDigits(raw);
    const current = value.charAt(index);
    // Typing over a filled box yields both digits; anything longer is a paste.
    const typed = current && digits.length === 2 && digits.includes(current) ? digits.replace(current, "") : digits;
    if (!typed && !current) return;

    store(
      (value.slice(0, index) + typed + value.slice(index + Math.max(typed.length, 1))).slice(0, length),
    );
    if (typed) focusBox(index + typed.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + (event.key === "ArrowRight" ? 1 : -1));
    } else if (event.key === "Backspace" && !value.charAt(index) && index > 0) {
      event.preventDefault();
      store(value.slice(0, index - 1) + value.slice(index));
      focusBox(index - 1);
    }
  };

  /**
   * --------------------------------------------------
   *  Mutations
   * --------------------------------------------------
   */
  useEffect(() => {
    filled.current = value.length;
  }, [value]);

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className} group>
      <div role="group" aria-labelledby={field.labelId} dir="ltr" className="af-otp">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(element) => {
              boxes.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            name={index === 0 ? name : undefined}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={t("Digit {{position}}", { position: index + 1 })}
            value={value.charAt(index)}
            disabled={disabled}
            className="af-input af-otp__box"
            onChange={(event) => write(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onFocus={(event) => {
              if (index > filled.current) focusBox(filled.current);
              else event.target.select();
            }}
            onBlur={(event) => {
              if (!boxes.current.includes(event.relatedTarget as HTMLInputElement)) field.touch();
            }}
            {...field.aria}
          />
        ))}
      </div>
    </FieldShell>
  );
}
