import { useContext, useId } from "react";
import { FormikContext, getIn } from "formik";

import type { FieldControl, FieldProps } from "@/interfaces/Fields";

/**
 * One binding for both modes: Formik when the field sits inside a form,
 * `value` + `onChange` when it does not.
 *
 * Reads `FormikContext` directly because `useFormikContext()` logs a warning
 * outside a form, which is a supported use here.
 */
export function useField<Value>(props: FieldProps<Value>): FieldControl<Value> {
  const { name, value, onChange, onBlur, error, hint, required } = props;

  /**
   * --------------------------------------------------
   *  Reducers
   * --------------------------------------------------
   */
  const formik = useContext(FormikContext);
  // Scoped, so two forms on one page can both have an "email" field.
  const id = `${useId()}-${name}`;

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  const bound = onChange === undefined && formik ? formik : null;
  const formikError: unknown = bound && getIn(bound.touched, name) ? getIn(bound.errors, name) : undefined;
  const message = bound ? (typeof formikError === "string" ? formikError : undefined) : error;
  const invalid = Boolean(message);

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const setValue = (next: Value) => {
    if (bound) void bound.setFieldValue(name, next);
    else onChange?.(next);
  };

  const touch = () => {
    if (bound) void bound.setFieldTouched(name, true);
    onBlur?.();
  };

  return {
    id,
    labelId: `${id}-label`,
    value: bound ? (getIn(bound.values, name) as Value | undefined) : value,
    setValue,
    touch,
    invalid,
    message,
    aria: {
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid || hint ? `${id}-message` : undefined,
      "aria-required": required || undefined,
    },
  };
}
