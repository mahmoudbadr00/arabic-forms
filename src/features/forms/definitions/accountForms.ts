import * as Yup from "yup";

import { regions } from "@/features/regions/constants/regions";
import { hijriDateSchema } from "@/features/hijri/validations/hijriDateSchema";
import { phoneSchema } from "@/features/phone/validations/phoneSchema";
import { todayIso } from "@/utils/isoDate";
import {
  codeSchema,
  confirmPasswordSchema,
  consentSchema,
  emailSchema,
  passwordSchema,
  textSchema,
} from "@/validations/commonSchemas";
import type { FormFactory } from "../interfaces/Form";

/** Everything around a user's own account. */

export interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}

export const loginForm: FormFactory<LoginValues> = ({ t }) => ({
  title: t("Sign in"),
  description: t("Welcome back. Enter your details to continue."),
  submitLabel: t("Sign in"),
  initialValues: { email: "", password: "", remember: false },
  fields: [
    { name: "email", type: "email", label: t("Email"), required: true, wide: true, autoComplete: "username" },
    { name: "password", type: "password", label: t("Password"), required: true, wide: true },
    { name: "remember", type: "checkbox", label: t("Remember me"), wide: true },
  ],
  schema: Yup.object({
    email: emailSchema(t),
    // Strength rules belong to choosing a password, not to typing an old one.
    password: Yup.string().required(t("This field is required.")),
    remember: Yup.boolean(),
  }),
});

export interface RegisterValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export const registerForm: FormFactory<RegisterValues> = ({ t, locale, country }) => ({
  title: t("Create an account"),
  submitLabel: t("Create an account"),
  initialValues: {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  },
  fields: [
    { name: "fullName", type: "text", label: t("Full name"), required: true, wide: true, autoComplete: "name" },
    { name: "email", type: "email", label: t("Email"), required: true, autoComplete: "email" },
    { name: "phone", type: "phone", label: t("Mobile number"), required: true },
    { name: "password", type: "password", label: t("Password"), required: true, autoComplete: "new-password" },
    {
      name: "confirmPassword",
      type: "password",
      label: t("Confirm password"),
      required: true,
      autoComplete: "new-password",
    },
    {
      name: "acceptTerms",
      type: "checkbox",
      label: t("I agree to the terms and conditions"),
      required: true,
      wide: true,
    },
  ],
  schema: Yup.object({
    fullName: textSchema(t, { min: 3, max: 120 }),
    email: emailSchema(t),
    phone: phoneSchema(t, { country, locale }),
    password: passwordSchema(t),
    confirmPassword: confirmPasswordSchema(t),
    acceptTerms: consentSchema(t),
  }),
});

export interface ForgotPasswordValues {
  email: string;
}

export const forgotPasswordForm: FormFactory<ForgotPasswordValues> = ({ t }) => ({
  title: t("Forgot your password?"),
  description: t("Enter your email and we will send you a reset link."),
  submitLabel: t("Send the link"),
  initialValues: { email: "" },
  fields: [{ name: "email", type: "email", label: t("Email"), required: true, wide: true, autoComplete: "email" }],
  schema: Yup.object({ email: emailSchema(t) }),
});

export interface ResetPasswordValues {
  password: string;
  confirmPassword: string;
}

export const resetPasswordForm: FormFactory<ResetPasswordValues> = ({ t }) => ({
  title: t("Set a new password"),
  submitLabel: t("Save"),
  initialValues: { password: "", confirmPassword: "" },
  fields: [
    {
      name: "password",
      type: "password",
      label: t("Password"),
      required: true,
      wide: true,
      autoComplete: "new-password",
    },
    {
      name: "confirmPassword",
      type: "password",
      label: t("Confirm password"),
      required: true,
      wide: true,
      autoComplete: "new-password",
    },
  ],
  schema: Yup.object({ password: passwordSchema(t), confirmPassword: confirmPasswordSchema(t) }),
});

export interface OtpValues {
  code: string;
}

export const otpForm: FormFactory<OtpValues> = ({ t }) => ({
  title: t("Verification code"),
  description: t("Enter the code we sent to your phone."),
  submitLabel: t("Verify"),
  initialValues: { code: "" },
  fields: [{ name: "code", type: "otp", label: t("Verification code"), required: true, wide: true }],
  schema: Yup.object({ code: codeSchema(t) }),
});

export interface ProfileValues {
  fullName: string;
  gender: string;
  /** Gregorian "YYYY-MM-DD". */
  birthDate: string;
  phone: string;
  email: string;
  region: string;
}

export const profileForm: FormFactory<ProfileValues> = ({ t, locale, country }) => {
  const today = todayIso();
  return {
    title: t("Profile"),
    submitLabel: t("Save"),
    initialValues: { fullName: "", gender: "", birthDate: "", phone: "", email: "", region: "" },
    fields: [
      { name: "fullName", type: "text", label: t("Full name"), required: true, wide: true, autoComplete: "name" },
      { name: "email", type: "email", label: t("Email"), required: true, autoComplete: "email" },
      { name: "phone", type: "phone", label: t("Mobile number"), required: true },
      { name: "birthDate", type: "hijriDate", label: t("Date of birth (Hijri)"), max: today },
      {
        name: "region",
        type: "select",
        label: t("Governorate or region"),
        options: regions[country].map(({ code, name }) => ({ value: code, label: name[locale] })),
      },
      {
        name: "gender",
        type: "radio",
        label: t("Gender"),
        wide: true,
        options: [
          { value: "male", label: t("Male") },
          { value: "female", label: t("Female") },
        ],
      },
    ],
    schema: Yup.object({
      fullName: textSchema(t, { min: 3, max: 120 }),
      gender: Yup.string(),
      birthDate: hijriDateSchema(t, { required: false, max: today }),
      phone: phoneSchema(t, { country, locale }),
      email: emailSchema(t),
      region: Yup.string(),
    }),
  };
};
