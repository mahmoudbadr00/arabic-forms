import * as Yup from "yup";

import { hijriDateSchema } from "@/features/hijri/validations/hijriDateSchema";
import { ibanSchema } from "@/features/iban/validations/ibanSchema";
import { parseNationalId } from "@/features/nationalId/utils/parseNationalId";
import { nationalIdSchema } from "@/features/nationalId/validations/nationalIdSchema";
import { phoneSchema } from "@/features/phone/validations/phoneSchema";
import { regions } from "@/features/regions/constants/regions";
import { SAUDI_REGISTER_LENGTH, taxFormats } from "@/features/taxNumber/constants/taxFormats";
import { isTaxCountry } from "@/features/taxNumber/utils/validateTaxNumber";
import { saudiRegisterSchema, taxNumberSchema } from "@/features/taxNumber/validations/taxNumberSchemas";
import { todayIso } from "@/utils/isoDate";
import {
  arabicNameSchema,
  consentSchema,
  emailSchema,
  fileSchema,
  textSchema,
} from "@/validations/commonSchemas";
import type { FormFactory } from "../interfaces/Form";

/** Bank details, identity and business onboarding. */

export interface BankAccountValues {
  holderName: string;
  bankName: string;
  iban: string;
}

export const bankAccountForm: FormFactory<BankAccountValues> = ({ t, country }) => ({
  title: t("Bank account"),
  submitLabel: t("Save"),
  initialValues: { holderName: "", bankName: "", iban: "" },
  fields: [
    { name: "holderName", type: "text", label: t("Account holder"), required: true, autoComplete: "name" },
    { name: "bankName", type: "text", label: t("Bank name"), required: true },
    { name: "iban", type: "iban", country, label: t("IBAN"), required: true, wide: true },
  ],
  schema: Yup.object({
    holderName: textSchema(t, { min: 3, max: 120 }),
    bankName: textSchema(t, { max: 120 }),
    iban: ibanSchema(t, { countries: [country] }),
  }),
});

const ID_PHOTO_TYPES = "image/jpeg,image/png,application/pdf";

export interface IdentityValues {
  fullName: string;
  nationalId: string;
  /** Gregorian "YYYY-MM-DD". */
  birthDate: string;
  idPhoto: File | null;
  confirm: boolean;
}

export const identityForm: FormFactory<IdentityValues> = ({ t, country }) => {
  const today = todayIso();
  return {
    title: t("Identity verification"),
    submitLabel: t("Verify"),
    initialValues: { fullName: "", nationalId: "", birthDate: "", idPhoto: null, confirm: false },
    fields: [
      { name: "fullName", type: "text", label: t("Four-part name in Arabic"), required: true, wide: true },
      { name: "nationalId", type: "nationalId", country, label: t("National ID"), required: true },
      { name: "birthDate", type: "hijriDate", label: t("Date of birth (Hijri)"), required: true, max: today },
      {
        name: "idPhoto",
        type: "file",
        accept: ID_PHOTO_TYPES,
        label: t("Photo of the ID"),
        required: true,
        wide: true,
      },
      {
        name: "confirm",
        type: "checkbox",
        label: t("I confirm that the details above are correct"),
        required: true,
        wide: true,
      },
    ],
    schema: Yup.object({
      fullName: arabicNameSchema(t, { minWords: 4 }),
      nationalId: nationalIdSchema(t, { country }),
      birthDate: hijriDateSchema(t, { max: today }).test(
        "matches-id",
        t("The birth date does not match the ID number."),
        (value, context) => {
          // Only Egypt and Kuwait encode a full birth date in the number.
          const encoded = parseNationalId(String(context.parent.nationalId ?? ""), country).details?.birthDate;
          return !value || !encoded || encoded === value;
        },
      ),
      idPhoto: fileSchema(t, { accept: ID_PHOTO_TYPES }),
      confirm: consentSchema(t),
    }),
  };
};

export interface BusinessValues {
  companyName: string;
  commercialRegister: string;
  taxNumber: string;
  contactPerson: string;
  phone: string;
  email: string;
  region: string;
}

export const businessForm: FormFactory<BusinessValues> = ({ t, locale, country }) => {
  const isSaudi = country === "SA";
  const tax = isTaxCountry(country) ? { country, mask: taxFormats[country].mask } : null;
  const taxField = { name: "taxNumber", label: t("Tax number"), required: true } as const;
  const registerField = {
    name: "commercialRegister",
    label: t("Commercial register"),
    required: true,
  } as const;

  return {
    title: t("Business registration"),
    submitLabel: t("Submit"),
    initialValues: {
      companyName: "",
      commercialRegister: "",
      taxNumber: "",
      contactPerson: "",
      phone: "",
      email: "",
      region: "",
    },
    fields: [
      {
        name: "companyName",
        type: "text",
        label: t("Company name"),
        required: true,
        wide: true,
        autoComplete: "organization",
      },
      // Only Saudi Arabia's register has one documented format.
      isSaudi
        ? { ...registerField, type: "masked", mask: "#".repeat(SAUDI_REGISTER_LENGTH) }
        : { ...registerField, type: "text" },
      tax ? { ...taxField, type: "masked", mask: tax.mask } : { ...taxField, type: "text" },
      { name: "contactPerson", type: "text", label: t("Contact person"), required: true, autoComplete: "name" },
      { name: "phone", type: "phone", label: t("Mobile number"), required: true },
      { name: "email", type: "email", label: t("Email"), required: true, autoComplete: "email" },
      {
        name: "region",
        type: "select",
        label: t("Governorate or region"),
        required: true,
        options: regions[country].map(({ code, name }) => ({ value: code, label: name[locale] })),
      },
    ],
    schema: Yup.object({
      companyName: textSchema(t, { min: 2, max: 160 }),
      commercialRegister: isSaudi ? saudiRegisterSchema(t) : textSchema(t, { max: 40 }),
      taxNumber: tax ? taxNumberSchema(t, { country: tax.country }) : textSchema(t, { max: 40 }),
      contactPerson: textSchema(t, { min: 3, max: 120 }),
      phone: phoneSchema(t, { country, locale }),
      email: emailSchema(t),
      region: Yup.string().required(t("This field is required.")),
    }),
  };
};
