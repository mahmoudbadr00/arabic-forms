import type { FieldProps } from "@/interfaces/Fields";

export interface HijriDateFieldProps extends FieldProps<string> {
  /** Earliest day the calendar offers, Gregorian "YYYY-MM-DD". */
  min?: string;
  /** Latest day the calendar offers, Gregorian "YYYY-MM-DD". */
  max?: string;
}

export interface HijriCalendarProps {
  /** Selected day, Gregorian "YYYY-MM-DD". */
  value: string | null;
  min?: string;
  max?: string;
  onSelect: (iso: string) => void;
  onClose: () => void;
}
