import { useField } from "@/hooks/useField";
import type { FieldProps, SelectOption } from "@/interfaces/Fields";
import FieldShell from "./FieldShell";

export interface RadioFieldProps extends FieldProps<string> {
  options: readonly SelectOption[];
}

export default function RadioField(props: RadioFieldProps) {
  const { options, label, required, hint, className, disabled } = props;
  const field = useField<string>(props);
  const { "aria-invalid": ariaInvalid, ...groupAria } = field.aria;

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className} group>
      <div role="radiogroup" aria-labelledby={field.labelId} className="af-options" {...groupAria}>
        {options.map((option) => (
          <label key={option.value} className="af-option">
            <input
              type="radio"
              // Scoped: native radios with one name across two forms would share a group.
              name={field.id}
              value={option.value}
              checked={field.value === option.value}
              disabled={disabled}
              aria-invalid={ariaInvalid}
              onChange={() => field.setValue(option.value)}
              onBlur={field.touch}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </FieldShell>
  );
}
