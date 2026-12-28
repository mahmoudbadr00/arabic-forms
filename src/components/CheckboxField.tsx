import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import FieldShell from "./FieldShell";

export type CheckboxFieldProps = Omit<FieldProps<boolean>, "placeholder">;

export default function CheckboxField(props: CheckboxFieldProps) {
  const { name, label, required, hint, className, disabled } = props;
  const field = useField<boolean>(props);

  return (
    <FieldShell control={field} hint={hint} className={className}>
      <label className="af-option">
        <input
          id={field.id}
          name={name}
          type="checkbox"
          checked={Boolean(field.value)}
          disabled={disabled}
          onChange={(event) => field.setValue(event.target.checked)}
          onBlur={field.touch}
          {...field.aria}
        />
        <span>
          {label}
          {required && (
            <span className="af-required" aria-hidden>
              *
            </span>
          )}
        </span>
      </label>
    </FieldShell>
  );
}
