import * as Yup from "yup";

import { regions } from "@/features/regions/constants/regions";
import { phoneSchema } from "@/features/phone/validations/phoneSchema";
import { textSchema } from "@/validations/commonSchemas";
import type { FieldDefinition, FormContext, FormFactory } from "../interfaces/Form";

/** Delivery and checkout, sharing one address block. */

export interface AddressValues {
  recipient: string;
  phone: string;
  region: string;
  city: string;
  street: string;
  building: string;
  floor: string;
  landmark: string;
  postalCode: string;
}

const emptyAddress: AddressValues = {
  recipient: "",
  phone: "",
  region: "",
  city: "",
  street: "",
  building: "",
  floor: "",
  landmark: "",
  postalCode: "",
};

/**
 * --------------------------------------------------
 *  Functions
 * --------------------------------------------------
 */

const addressFields = ({ t, locale, country }: FormContext): FieldDefinition<keyof AddressValues>[] => [
  { name: "recipient", type: "text", label: t("Recipient name"), required: true, autoComplete: "name" },
  { name: "phone", type: "phone", label: t("Mobile number"), required: true },
  {
    name: "region",
    type: "select",
    label: t("Governorate or region"),
    required: true,
    options: regions[country].map(({ code, name }) => ({ value: code, label: name[locale] })),
  },
  { name: "city", type: "text", label: t("City or district"), required: true, autoComplete: "address-level2" },
  { name: "street", type: "text", label: t("Street"), required: true, wide: true, autoComplete: "address-line1" },
  { name: "building", type: "text", label: t("Building"), required: true },
  { name: "floor", type: "text", label: t("Floor and apartment") },
  { name: "landmark", type: "text", label: t("Landmark") },
  { name: "postalCode", type: "masked", mask: "#####", label: t("Postal code"), autoComplete: "postal-code" },
];

const addressRules = ({ t, locale, country }: FormContext) => ({
  recipient: textSchema(t, { min: 3, max: 120 }),
  phone: phoneSchema(t, { country, locale }),
  region: Yup.string().required(t("This field is required.")),
  city: textSchema(t),
  street: textSchema(t),
  building: textSchema(t, { max: 30 }),
  floor: textSchema(t, { required: false, max: 30 }),
  landmark: textSchema(t, { required: false }),
  postalCode: Yup.string(),
});

export const addressForm: FormFactory<AddressValues> = (context) => ({
  title: context.t("Address"),
  submitLabel: context.t("Save"),
  initialValues: emptyAddress,
  fields: addressFields(context),
  schema: Yup.object(addressRules(context)),
});

export interface CheckoutValues extends AddressValues {
  paymentMethod: string;
  notes: string;
}

export const checkoutForm: FormFactory<CheckoutValues> = (context) => {
  const { t } = context;
  return {
    title: t("Checkout"),
    submitLabel: t("Place the order"),
    initialValues: { ...emptyAddress, paymentMethod: "cash", notes: "" },
    fields: [
      ...addressFields(context).map((field, index) =>
        index === 0 ? { ...field, section: t("Delivery address") } : field,
      ),
      {
        name: "paymentMethod",
        type: "radio",
        label: t("Payment method"),
        required: true,
        wide: true,
        section: t("Payment"),
        options: [
          { value: "cash", label: t("Cash on delivery") },
          { value: "card", label: t("Card") },
          { value: "transfer", label: t("Bank transfer") },
        ],
      },
      { name: "notes", type: "textarea", rows: 3, label: t("Order notes"), wide: true },
    ],
    schema: Yup.object({
      ...addressRules(context),
      paymentMethod: Yup.string().required(t("This field is required.")),
      notes: textSchema(t, { required: false, max: 500 }),
    }),
  };
};
