import MaskedField, { type MaskedFieldProps } from "@/components/MaskedField";
import { useArabicForms } from "@/context/ArabicFormsProvider";
import type { CountryCode } from "@/interfaces/Common";
import { nationalIdFormats } from "../constants/nationalIdFormats";

export interface NationalIdFieldProps extends Omit<MaskedFieldProps, "mask"> {
  /** Defaults to the provider's country. */
  country?: CountryCode;
}

/** Masks per country and stores digits only. Pair it with `nationalIdSchema`. */
export default function NationalIdField({ country, ...props }: NationalIdFieldProps) {
  const context = useArabicForms();
  return <MaskedField {...props} mask={nationalIdFormats[country ?? context.country].mask} />;
}
