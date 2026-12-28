import type { InputHTMLAttributes } from "react";
import clsx from "clsx";

import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import { toLatinDigits } from "@/utils/digits";
import FieldShell from "./FieldShell";

export interface InputFieldProps extends FieldProps<string> {
  type?: "text" | "email" | "tel" | "url" | "number" | "time" | "textarea";
  /** Rows of a `textarea`. */
  rows?: number;
  maxLength?: number;
}

/** Content that reads left-to-right whatever the page's direction is. */
const ltrTypes = new Set(["email", "tel", "url", "number", "time"]);

/**
 * Text-like fields.
 *
 * `number` stays a text input with a numeric keypad: the native one refuses
 * Arabic digits, and scrolls the value away under the mouse wheel.
 */
export default function InputField(props: InputFieldProps) {
  const {
    type = "text",
    rows = 4,
    maxLength,
    label,
    required,
    hint,
    className,
    disabled,
    placeholder,
    autoComplete,
    name,
  } = props;
  const field = useField<string>(props);

  const shared = {
    id: field.id,
    name,
    value: field.value ?? "",
    disabled,
    placeholder,
    autoComplete,
    maxLength,
    onBlur: field.touch,
    ...field.aria,
  };

  const isNumber = type === "number";
  const inputMode: InputHTMLAttributes<HTMLInputElement>["inputMode"] = isNumber ? "numeric" : undefined;

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      {type === "textarea" ? (
        <textarea
          {...shared}
          rows={rows}
          className="af-input af-input--area"
          onChange={(event) => field.setValue(event.target.value)}
        />
      ) : (
        <input
          {...shared}
          type={isNumber ? "text" : type}
          inputMode={inputMode}
          dir={ltrTypes.has(type) ? "ltr" : undefined}
          className={clsx("af-input", ltrTypes.has(type) && "af-input--ltr")}
          onChange={(event) =>
            field.setValue(
              isNumber ? toLatinDigits(event.target.value).replace(/[^\d.]/g, "") : event.target.value,
            )
          }
        />
      )}
    </FieldShell>
  );
}
