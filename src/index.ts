/** The React entry: fields, ready-made forms, and everything from `core` and `yup`. */
export * from "./core";
export * from "./yup";

export { default as ArabicFormsProvider, useArabicForms } from "./context/ArabicFormsProvider";
export type { ArabicFormsContextValue, ArabicFormsProviderProps } from "./context/interfaces/ArabicFormsContext";

export { default as InputField, type InputFieldProps } from "./components/InputField";
export { default as PasswordField, type PasswordFieldProps } from "./components/PasswordField";
export { default as SelectField, type SelectFieldProps } from "./components/SelectField";
export { default as RadioField, type RadioFieldProps } from "./components/RadioField";
export { default as CheckboxField, type CheckboxFieldProps } from "./components/CheckboxField";
export { default as MaskedField, type MaskedFieldProps } from "./components/MaskedField";
export { default as OtpField, type OtpFieldProps } from "./components/OtpField";
export { default as RatingField, type RatingFieldProps } from "./components/RatingField";
export { default as AmountField, type AmountFieldProps } from "./components/AmountField";
export { default as FileField, type FileFieldProps } from "./components/FileField";
export { default as PhoneField, type PhoneFieldProps } from "./features/phone/components/PhoneField";
export { default as NationalIdField, type NationalIdFieldProps } from "./features/nationalId/components/NationalIdField";
export { default as IbanField, type IbanFieldProps } from "./features/iban/components/IbanField";
export { default as HijriDateField } from "./features/hijri/components/HijriDateField";
export type { HijriDateFieldProps } from "./features/hijri/interfaces/HijriProps";
export type { FieldProps, SelectOption } from "./interfaces/Fields";

export { useMaskedInput } from "./hooks/useMaskedInput";
export type { MaskedInputBinding, MaskedInputOptions } from "./hooks/useMaskedInput";

export { default as ArabicForm } from "./features/forms/components/ArabicForm";
export { createReadyForm } from "./features/forms/components/createReadyForm";
export * from "./features/forms/components/readyForms";
export type {
  ArabicFormProps,
  FieldDefinition,
  FieldKind,
  FieldOverride,
  FieldOverrides,
  FormContext,
  FormDefinition,
  FormFactory,
  FormFailure,
  ReadyFormProps,
} from "./features/forms/interfaces/Form";
export type {
  ForgotPasswordValues,
  LoginValues,
  OtpValues,
  ProfileValues,
  RegisterValues,
  ResetPasswordValues,
} from "./features/forms/definitions/accountForms";
export type { AddressValues, CheckoutValues } from "./features/forms/definitions/orderForms";
export type {
  BankAccountValues,
  BusinessValues,
  IdentityValues,
} from "./features/forms/definitions/verificationForms";
export type {
  AppointmentValues,
  ContactValues,
  FeedbackValues,
  JobApplicationValues,
  SupportValues,
} from "./features/forms/definitions/messageForms";
