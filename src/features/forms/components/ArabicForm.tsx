import { Fragment, useMemo, useRef, useState } from "react";
import { Formik, type FormikHelpers } from "formik";
import clsx from "clsx";

import { useArabicForms } from "@/context/ArabicFormsProvider";
import type { ArabicFormProps, FieldDefinition, FormFailure } from "../interfaces/Form";
import { generalMessage, mapFieldErrors } from "../utils/fieldErrors";
import { trimValues } from "../utils/trimValues";
import FocusFirstError from "./FocusFirstError";
import FormField from "./FormField";

/**
 * Renders a form definition and owns the submit contract: a field error goes
 * under its input, anything else goes to `onFailure`, and nothing is dropped.
 */
export default function ArabicForm<Values extends object>({
  definition,
  onSubmit,
  initialValues,
  fields: overrides,
  title = definition.title,
  description = definition.description,
  submitLabel = definition.submitLabel,
  fieldErrorMap,
  onFailure,
  resetOnSuccess = false,
  className,
  children,
}: ArabicFormProps<Values>) {
  const { t, dir, locale } = useArabicForms();

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  const [formError, setFormError] = useState<string | null>(null);

  /**
   * Refused values and why. Formik re-validates on every change and forgets
   * what it was told from outside, so the refusal is replayed through
   * `validate` for as long as the field still holds the refused value.
   */
  const refused = useRef<Record<string, { value: unknown; message: string }>>({});

  const fields = useMemo(
    () =>
      definition.fields.map(
        (field) => ({ ...field, ...overrides?.[field.name] }) as FieldDefinition<typeof field.name>,
      ),
    [definition, overrides],
  );

  // Fixed at mount: a new object on every render must not reset the form.
  const [startValues] = useState<Values>(() => ({ ...definition.initialValues, ...initialValues }));

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const validate = (values: Values) =>
    Object.fromEntries(
      Object.entries(refused.current)
        .filter(([name, entry]) => values[name as keyof Values] === entry.value)
        .map(([name, entry]) => [name, entry.message]),
    );

  const reportFailure = async (failure: FormFailure, values: Values, helpers: FormikHelpers<Values>) => {
    const mapped = mapFieldErrors(
      failure.errors,
      fields.map((field) => field.name),
      fieldErrorMap,
    );

    refused.current = Object.fromEntries(
      Object.entries(mapped.fields).map(([name, message]) => [
        name,
        { value: values[name as keyof Values], message },
      ]),
    );
    await helpers.validateForm();

    const message = generalMessage(failure, mapped);
    if (!message) return;
    if (onFailure) onFailure(message, failure);
    else setFormError(message);
  };

  const handleSubmit = async (values: Values, helpers: FormikHelpers<Values>) => {
    let failure: FormFailure | null | undefined | void;
    try {
      failure = await onSubmit(trimValues(values, fields), helpers);
    } catch {
      // A thrown error is a bug or a dead network; its text is not for the user.
      failure = { message: t("Something went wrong. Please try again.") };
    }

    if (failure) await reportFailure(failure, values, helpers);
    else if (resetOnSuccess) helpers.resetForm();
  };

  return (
    <Formik<Values>
      initialValues={startValues}
      validationSchema={definition.schema}
      validate={validate}
      onSubmit={handleSubmit}
    >
      {(formik) => (
        <form
          noValidate
          dir={dir}
          lang={locale}
          className={clsx("af-form", className)}
          onSubmit={(event) => {
            // Submitting again is a retry, so the last refusal no longer counts.
            refused.current = {};
            setFormError(null);
            formik.handleSubmit(event);
          }}
        >
          <FocusFirstError />

          {title && (
            <header className="af-form__header">
              <h2 className="af-form__title">{title}</h2>
              {description && <p className="af-form__description">{description}</p>}
            </header>
          )}

          <div className="af-form__fields">
            {fields.map((field) => (
              <Fragment key={field.name}>
                {field.section && <h3 className="af-form__section">{field.section}</h3>}
                <FormField definition={field} />
              </Fragment>
            ))}
          </div>

          {formError && (
            <p role="alert" className="af-message af-message--error">
              {formError}
            </p>
          )}

          <button type="submit" className="af-submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? t("Sending…") : submitLabel}
          </button>

          {children}
        </form>
      )}
    </Formik>
  );
}
