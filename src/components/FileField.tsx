import { useRef, type ChangeEvent } from "react";

import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import FieldShell from "./FieldShell";
import { CloseIcon } from "./Icons";

export interface FileFieldProps extends FieldProps<File | null> {
  /** Native `accept` syntax. Pair it with `fileSchema`, which enforces it. */
  accept?: string;
}

export default function FileField(props: FileFieldProps) {
  const { name, accept, label, required, hint, className, disabled } = props;
  const { t } = useArabicForms();
  const field = useField<File | null>(props);
  const input = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    field.setValue(event.target.files?.[0] ?? null);
    // Lets the same file be chosen again after it was removed.
    event.target.value = "";
  };

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <div className="af-group af-file">
        <input
          ref={input}
          id={field.id}
          name={name}
          type="file"
          accept={accept}
          disabled={disabled}
          className="af-file__input"
          onChange={handleChange}
          onBlur={field.touch}
          {...field.aria}
        />
        <span className="af-file__name" data-empty={!field.value || undefined}>
          {field.value ? <bdi>{field.value.name}</bdi> : t("Choose a file")}
        </span>
        {field.value && !disabled && (
          <button
            type="button"
            className="af-icon-button"
            aria-label={t("Remove the file")}
            onClick={() => {
              field.setValue(null);
              input.current?.focus();
            }}
          >
            <CloseIcon />
          </button>
        )}
      </div>
    </FieldShell>
  );
}
