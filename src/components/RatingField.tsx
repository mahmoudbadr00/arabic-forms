import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import FieldShell from "./FieldShell";
import { StarIcon } from "./Icons";

export interface RatingFieldProps extends FieldProps<number> {
  max?: number;
}

/** Stars over native radio buttons, so arrow keys and screen readers work unaided. */
export default function RatingField(props: RatingFieldProps) {
  const { max = 5, label, required, hint, className, disabled } = props;
  const field = useField<number>(props);
  const { "aria-invalid": ariaInvalid, ...groupAria } = field.aria;

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className} group>
      <div role="radiogroup" aria-labelledby={field.labelId} className="af-rating" {...groupAria}>
        {Array.from({ length: max }, (_, index) => index + 1).map((score) => (
          <label key={score} className="af-rating__star" data-filled={score <= (field.value ?? 0) || undefined}>
            <input
              type="radio"
              name={field.id}
              value={score}
              checked={field.value === score}
              disabled={disabled}
              aria-invalid={ariaInvalid}
              aria-label={`${score} / ${max}`}
              onChange={() => field.setValue(score)}
              onBlur={field.touch}
            />
            <StarIcon />
          </label>
        ))}
      </div>
    </FieldShell>
  );
}
