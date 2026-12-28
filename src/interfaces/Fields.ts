import type { ReactNode } from "react";

/** What every field accepts, bound to Formik by `name` or driven by `value` + `onChange`. */
export interface FieldProps<Value> {
  /** Formik field path, and the control's `name`. */
  name: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  /** Helper text, replaced by the error message when the field is invalid. */
  hint?: ReactNode;
  placeholder?: string;
  autoComplete?: string;
  className?: string;

  // Standalone mode, outside Formik.
  value?: Value;
  onChange?: (value: Value) => void;
  onBlur?: () => void;
  error?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

/** The binding `useField` hands to a control. */
export interface FieldControl<Value> {
  id: string;
  labelId: string;
  value: Value | undefined;
  setValue: (value: Value) => void;
  touch: () => void;
  invalid: boolean;
  message: string | undefined;
  /** Spread on the control so assistive technology hears the state. */
  aria: {
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
    "aria-required": true | undefined;
  };
}
