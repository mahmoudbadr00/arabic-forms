import { useState } from "react";

import { useArabicForms } from "@/context/ArabicFormsProvider";
import { useField } from "@/hooks/useField";
import type { FieldProps } from "@/interfaces/Fields";
import FieldShell from "./FieldShell";
import { EyeIcon, EyeOffIcon } from "./Icons";

export type PasswordFieldProps = FieldProps<string>;

export default function PasswordField(props: PasswordFieldProps) {
  const { name, label, required, hint, className, disabled, placeholder } = props;
  const { t } = useArabicForms();
  const field = useField<string>(props);
  const [visible, setVisible] = useState(false);

  return (
    <FieldShell control={field} label={label} required={required} hint={hint} className={className}>
      <div className="af-group" dir="ltr">
        <input
          id={field.id}
          name={name}
          type={visible ? "text" : "password"}
          value={field.value ?? ""}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete={props.autoComplete ?? "current-password"}
          className="af-group__input af-input--ltr"
          onChange={(event) => field.setValue(event.target.value)}
          onBlur={field.touch}
          {...field.aria}
        />
        <button
          type="button"
          className="af-icon-button"
          disabled={disabled}
          aria-label={visible ? t("Hide password") : t("Show password")}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </FieldShell>
  );
}
