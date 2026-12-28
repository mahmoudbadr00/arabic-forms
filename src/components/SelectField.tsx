import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import type { FieldProps, SelectOption } from "@/interfaces/Fields";
import FieldShell from "./FieldShell";

export interface SelectFieldProps extends FieldProps<string> {
  options: readonly SelectOption[];
}

export default function SelectField(props: SelectFieldProps) {
  const { name, options, label, required, hint, className, disabled, placeholder, autoComplete } = props;
  const { t } = useArabicForms();
  const field = useField<string>(props);

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <select
        id={field.id}
        name={name}
        value={field.value ?? ""}
        disabled={disabled}
        autoComplete={autoComplete}
        className="af-input af-input--select"
        onChange={(event) => field.setValue(event.target.value)}
        onBlur={field.touch}
        {...field.aria}
      >
        <option value="" disabled={required}>
          {placeholder ?? t("Choose…")}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
