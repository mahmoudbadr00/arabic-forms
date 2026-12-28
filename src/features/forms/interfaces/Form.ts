import type { ReactNode } from "react";
import type { FormikHelpers } from "formik";
import type { AnySchema } from "yup";
import type { CountryCode, Locale } from "@/interfaces/Common";
import type { SelectOption } from "@/interfaces/Fields";
import type { Translate } from "@/lib/i18n/interfaces/I18n";

export type FormValues = Record<string, unknown>;

/** Which control a field renders, with what only that control needs. */
export type FieldKind =
  | { type: "text" | "email" | "number" | "time" }
  | { type: "password" }
  | { type: "checkbox" }
  | { type: "phone" }
  | { type: "textarea"; rows?: number }
  | { type: "select" | "radio"; options: readonly SelectOption[] }
  | { type: "nationalId"; country?: CountryCode }
  | { type: "iban"; country?: CountryCode }
  | { type: "hijriDate"; min?: string; max?: string }
  | { type: "masked"; mask: string }
  | { type: "otp"; length?: number }
  | { type: "rating"; max?: number }
  | { type: "amount"; currency?: string }
  | { type: "file"; accept?: string };

interface FieldBase<Name extends string> {
  name: Name;
  label: string;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  /** Takes the full row instead of one of the two columns. */
  wide?: boolean;
  /** Heading shown above this field, starting a new group. */
  section?: string;
}

export type FieldDefinition<Name extends string = string> = FieldBase<Name> & FieldKind;

/** Changes to one field of a ready-made form. Setting `type` swaps the control. */
export type FieldOverride = Partial<Omit<FieldBase<string>, "name">> & (FieldKind | { type?: undefined });

export type FieldOverrides<Values> = { [Name in keyof Values]?: FieldOverride };

export interface FormDefinition<Values extends object> {
  title: string;
  description?: string;
  submitLabel: string;
  initialValues: Values;
  fields: readonly FieldDefinition<Extract<keyof Values, string>>[];
  schema: AnySchema;
}

/** What a definition may depend on. */
export interface FormContext {
  t: Translate;
  locale: Locale;
  country: CountryCode;
}

export type FormFactory<Values extends object> = (context: FormContext) => FormDefinition<Values>;

/** What `onSubmit` returns when the server refused the values. */
export interface FormFailure {
  message: string;
  /** Messages keyed by field, as a Laravel or Rails style 422 sends them. */
  errors?: Record<string, string | readonly string[]>;
}

type SubmitResult = FormFailure | null | undefined | void;

export interface ArabicFormProps<Values extends object> {
  definition: FormDefinition<Values>;
  /** Resolve with nothing on success, or with a `FormFailure`. */
  onSubmit: (values: Values, helpers: FormikHelpers<Values>) => SubmitResult | Promise<SubmitResult>;
  /** Merged over the definition's own. */
  initialValues?: Partial<Values>;
  fields?: FieldOverrides<Values>;
  /** `false` hides the heading. */
  title?: ReactNode;
  description?: ReactNode;
  submitLabel?: ReactNode;
  /** Backend key → form field, for names that do not already match. */
  fieldErrorMap?: Readonly<Record<string, Extract<keyof Values, string>>>;
  /** Receives what no field can show, usually to raise a toast. Without it the form shows the message itself. */
  onFailure?: (message: string, failure: FormFailure) => void;
  resetOnSuccess?: boolean;
  className?: string;
  /** Rendered under the submit button. */
  children?: ReactNode;
}

export type ReadyFormProps<Values extends object> = Omit<ArabicFormProps<Values>, "definition"> & {
  /** Overrides the provider's country for this form. */
  country?: CountryCode;
};
