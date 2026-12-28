import FieldShell from "@/components/FieldShell";
import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import { useMaskedInput } from "@/hooks/useMaskedInput";
import type { FieldProps } from "@/interfaces/Fields";
import { ibanFormats } from "../constants/ibanFormats";
import type { IbanCountry, IbanFormat } from "../interfaces/Iban";
import { cleanIban, formatIban } from "../utils/parseIban";

export interface IbanFieldProps extends FieldProps<string> {
  /** Shapes the placeholder. Defaults to the provider's country. */
  country?: IbanCountry;
}

const LONGEST_IBAN = 34;

/** Groups by four, uppercases, and stores the compact form a bank API expects. */
export default function IbanField(props: IbanFieldProps) {
  const { name, country, label, required, hint, className, disabled, placeholder } = props;
  const context = useArabicForms();
  const field = useField<string>(props);

  const value = cleanIban(field.value ?? "");
  const format: IbanFormat | undefined = (ibanFormats as Record<string, IbanFormat>)[value.slice(0, 2)];
  const example = country ?? context.country;

  const input = useMaskedInput({
    value,
    clean: cleanIban,
    format: formatIban,
    maxLength: format?.length ?? LONGEST_IBAN,
    onChange: field.setValue,
  });

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <input
        {...input}
        id={field.id}
        name={name}
        type="text"
        dir="ltr"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        disabled={disabled}
        placeholder={placeholder ?? formatIban(example + "0".repeat(ibanFormats[example].length - 2))}
        className="af-input af-input--ltr"
        onBlur={field.touch}
        {...field.aria}
      />
    </FieldShell>
  );
}
