import type { ReactNode } from "react";
import clsx from "clsx";

import { useArabicForms } from "@/context/ArabicFormsProvider";
import type { FieldControl } from "@/interfaces/Fields";

export interface FieldShellProps {
  control: Pick<FieldControl<unknown>, "id" | "labelId" | "invalid" | "message">;
  label?: string;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
  /** Several controls share the label (radio buttons, code boxes). */
  group?: boolean;
  children: ReactNode;
}

/** Label, control, then either the hint or the error. The same frame for every field. */
export default function FieldShell({
  control,
  label,
  required,
  hint,
  className,
  group = false,
  children,
}: FieldShellProps) {
  const { dir } = useArabicForms();
  const { id, labelId, invalid, message } = control;

  const labelContent = label && (
    <>
      {label}
      {required && (
        <span className="af-required" aria-hidden>
          *
        </span>
      )}
    </>
  );

  return (
    <div dir={dir} className={clsx("af-field", invalid && "af-field--invalid", className)}>
      {labelContent &&
        (group ? (
          <span id={labelId} className="af-label">
            {labelContent}
          </span>
        ) : (
          <label id={labelId} htmlFor={id} className="af-label">
            {labelContent}
          </label>
        ))}
      {children}
      {invalid ? (
        <p id={`${id}-message`} role="alert" className="af-message af-message--error">
          {message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-message`} className="af-message">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
