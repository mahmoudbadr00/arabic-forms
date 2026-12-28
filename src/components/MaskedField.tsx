import { useField } from "@/hooks/useField";
import { useMaskedInput } from "@/hooks/useMaskedInput";
import type { FieldProps } from "@/interfaces/Fields";
import { onlyDigits } from "@/utils/digits";
import { applyMask, maskLength } from "@/utils/mask";
import FieldShell from "./FieldShell";

export interface MaskedFieldProps extends FieldProps<string> {
  /** `#` is a digit, anything else a separator: "###-###-###". The stored value is digits only. */
  mask: string;
}

export default function MaskedField(props: MaskedFieldProps) {
  const { name, mask, label, required, hint, className, disabled, placeholder, autoComplete } = props;
  const field = useField<string>(props);
  const input = useMaskedInput({
    value: onlyDigits(field.value ?? ""),
    clean: onlyDigits,
    format: (digits) => applyMask(digits, mask),
    maxLength: maskLength(mask),
    onChange: field.setValue,
  });

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <input
        {...input}
        id={field.id}
        name={name}
        type="text"
        inputMode="numeric"
        dir="ltr"
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete ?? "off"}
        className="af-input af-input--ltr"
        onBlur={field.touch}
        {...field.aria}
      />
    </FieldShell>
  );
}
