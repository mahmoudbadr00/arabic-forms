import * as Yup from "yup";

import { hijriDateSchema } from "@/features/hijri/validations/hijriDateSchema";
import { phoneSchema } from "@/features/phone/validations/phoneSchema";
import { todayIso } from "@/utils/isoDate";
import { emailSchema, fileSchema, textSchema } from "@/validations/commonSchemas";
import type { FormFactory } from "../interfaces/Form";

/** Forms a visitor sends: messages, applications, bookings and feedback. */

export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export const contactForm: FormFactory<ContactValues> = ({ t, locale, country }) => ({
  title: t("Contact us"),
  submitLabel: t("Send"),
  initialValues: { name: "", email: "", phone: "", subject: "", message: "" },
  fields: [
    { name: "name", type: "text", label: t("Full name"), required: true, wide: true, autoComplete: "name" },
    { name: "email", type: "email", label: t("Email"), required: true, autoComplete: "email" },
    { name: "phone", type: "phone", label: t("Mobile number") },
    { name: "subject", type: "text", label: t("Subject"), required: true, wide: true },
    { name: "message", type: "textarea", label: t("Message"), required: true, wide: true },
  ],
  schema: Yup.object({
    name: textSchema(t, { min: 3, max: 120 }),
    email: emailSchema(t),
    phone: phoneSchema(t, { country, locale, required: false }),
    subject: textSchema(t, { max: 160 }),
    message: textSchema(t, { min: 10, max: 2000 }),
  }),
});

const CV_TYPES = ".pdf";

export interface JobApplicationValues {
  fullName: string;
  phone: string;
  email: string;
  position: string;
  experience: string;
  expectedSalary: number | "";
  cv: File | null;
  coverLetter: string;
}

export const jobApplicationForm: FormFactory<JobApplicationValues> = ({ t, locale, country }) => ({
  title: t("Job application"),
  submitLabel: t("Submit"),
  initialValues: {
    fullName: "",
    phone: "",
    email: "",
    position: "",
    experience: "",
    expectedSalary: "",
    cv: null,
    coverLetter: "",
  },
  fields: [
    { name: "fullName", type: "text", label: t("Full name"), required: true, wide: true, autoComplete: "name" },
    { name: "email", type: "email", label: t("Email"), required: true, autoComplete: "email" },
    { name: "phone", type: "phone", label: t("Mobile number"), required: true },
    { name: "position", type: "text", label: t("Position"), required: true, wide: true },
    { name: "experience", type: "number", label: t("Years of experience"), required: true },
    { name: "expectedSalary", type: "amount", label: t("Expected salary") },
    { name: "cv", type: "file", accept: CV_TYPES, label: t("CV (PDF)"), required: true, wide: true },
    { name: "coverLetter", type: "textarea", label: t("Cover letter"), wide: true },
  ],
  schema: Yup.object({
    fullName: textSchema(t, { min: 3, max: 120 }),
    phone: phoneSchema(t, { country, locale }),
    email: emailSchema(t),
    position: textSchema(t, { max: 120 }),
    experience: Yup.number()
      .typeError(t("Enter a valid number."))
      .required(t("This field is required."))
      .min(0, t("Enter a valid number."))
      .max(60, t("Enter a valid number.")),
    expectedSalary: Yup.number().typeError(t("Enter a valid number.")).min(0, t("Enter a valid number.")),
    cv: fileSchema(t, { accept: CV_TYPES }),
    coverLetter: textSchema(t, { required: false, max: 3000 }),
  }),
});

export interface AppointmentValues {
  name: string;
  phone: string;
  service: string;
  /** Gregorian "YYYY-MM-DD". */
  date: string;
  time: string;
  notes: string;
}

export const appointmentForm: FormFactory<AppointmentValues> = ({ t, locale, country }) => {
  const today = todayIso();
  return {
    title: t("Book an appointment"),
    submitLabel: t("Book"),
    initialValues: { name: "", phone: "", service: "", date: "", time: "", notes: "" },
    fields: [
      { name: "name", type: "text", label: t("Full name"), required: true, autoComplete: "name" },
      { name: "phone", type: "phone", label: t("Mobile number"), required: true },
      { name: "service", type: "text", label: t("Service"), required: true, wide: true },
      { name: "date", type: "hijriDate", label: t("Date (Hijri)"), required: true, min: today },
      { name: "time", type: "time", label: t("Time"), required: true },
      { name: "notes", type: "textarea", rows: 3, label: t("Notes"), wide: true },
    ],
    schema: Yup.object({
      name: textSchema(t, { min: 3, max: 120 }),
      phone: phoneSchema(t, { country, locale }),
      service: textSchema(t, { max: 160 }),
      date: hijriDateSchema(t, { min: today }),
      time: Yup.string().required(t("This field is required.")),
      notes: textSchema(t, { required: false, max: 500 }),
    }),
  };
};

export interface FeedbackValues {
  rating: number;
  comment: string;
  email: string;
}

export const feedbackForm: FormFactory<FeedbackValues> = ({ t }) => ({
  title: t("Your feedback"),
  submitLabel: t("Send"),
  initialValues: { rating: 0, comment: "", email: "" },
  fields: [
    { name: "rating", type: "rating", label: t("Rating"), required: true, wide: true },
    { name: "comment", type: "textarea", label: t("Comment"), wide: true },
    { name: "email", type: "email", label: t("Email"), wide: true, autoComplete: "email" },
  ],
  schema: Yup.object({
    rating: Yup.number().required().min(1, t("Choose a rating.")),
    comment: textSchema(t, { required: false, max: 1000 }),
    email: emailSchema(t, { required: false }),
  }),
});

export interface SupportValues {
  name: string;
  email: string;
  category: string;
  priority: string;
  subject: string;
  message: string;
}

export const supportForm: FormFactory<SupportValues> = ({ t }) => ({
  title: t("Support request"),
  submitLabel: t("Send"),
  initialValues: { name: "", email: "", category: "", priority: "normal", subject: "", message: "" },
  fields: [
    { name: "name", type: "text", label: t("Full name"), required: true, autoComplete: "name" },
    { name: "email", type: "email", label: t("Email"), required: true, autoComplete: "email" },
    {
      name: "category",
      type: "select",
      label: t("Category"),
      required: true,
      wide: true,
      options: [
        { value: "technical", label: t("Technical") },
        { value: "billing", label: t("Billing") },
        { value: "other", label: t("Other") },
      ],
    },
    {
      name: "priority",
      type: "radio",
      label: t("Priority"),
      wide: true,
      options: [
        { value: "low", label: t("Low") },
        { value: "normal", label: t("Normal") },
        { value: "urgent", label: t("Urgent") },
      ],
    },
    { name: "subject", type: "text", label: t("Subject"), required: true, wide: true },
    { name: "message", type: "textarea", label: t("Message"), required: true, wide: true },
  ],
  schema: Yup.object({
    name: textSchema(t, { min: 3, max: 120 }),
    email: emailSchema(t),
    category: Yup.string().required(t("This field is required.")),
    priority: Yup.string(),
    subject: textSchema(t, { max: 160 }),
    message: textSchema(t, { min: 10, max: 2000 }),
  }),
});
