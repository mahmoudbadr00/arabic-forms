import AmountField from "@/components/AmountField";
import CheckboxField from "@/components/CheckboxField";
import FileField from "@/components/FileField";
import InputField from "@/components/InputField";
import MaskedField from "@/components/MaskedField";
import OtpField from "@/components/OtpField";
import PasswordField from "@/components/PasswordField";
import RadioField from "@/components/RadioField";
import RatingField from "@/components/RatingField";
import SelectField from "@/components/SelectField";
import HijriDateField from "@/features/hijri/components/HijriDateField";
import IbanField from "@/features/iban/components/IbanField";
import NationalIdField from "@/features/nationalId/components/NationalIdField";
import PhoneField from "@/features/phone/components/PhoneField";
import type { FieldDefinition } from "../interfaces/Form";

/** Turns one field definition into its control. */
export default function FormField({ definition }: { definition: FieldDefinition }) {
  // `section` belongs to the form's layout, not to the control.
  const { wide, section, ...field } = definition;
  const className = wide ? "af-field--wide" : undefined;

  switch (field.type) {
    case "password":
      return <PasswordField {...field} className={className} />;
    case "select":
      return <SelectField {...field} className={className} />;
    case "radio":
      return <RadioField {...field} className={className} />;
    case "checkbox":
      return <CheckboxField {...field} className={className} />;
    case "phone":
      return <PhoneField {...field} className={className} />;
    case "nationalId":
      return <NationalIdField {...field} className={className} />;
    case "iban":
      return <IbanField {...field} className={className} />;
    case "hijriDate":
      return <HijriDateField {...field} className={className} />;
    case "masked":
      return <MaskedField {...field} className={className} />;
    case "otp":
      return <OtpField {...field} className={className} />;
    case "rating":
      return <RatingField {...field} className={className} />;
    case "amount":
      return <AmountField {...field} className={className} />;
    case "file":
      return <FileField {...field} className={className} />;
    default:
      return <InputField {...field} className={className} />;
  }
}
