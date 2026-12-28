import { useEffect, useRef } from "react";
import { useFormikContext } from "formik";

/** After a refused submit, takes the user to the first field that needs fixing. */
export default function FocusFirstError() {
  const { submitCount, isSubmitting } = useFormikContext();
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (submitCount === 0 || isSubmitting) return;
    marker.current?.closest("form")?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [submitCount, isSubmitting]);

  return <span ref={marker} hidden />;
}
