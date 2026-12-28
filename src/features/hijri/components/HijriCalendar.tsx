import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { ChevronIcon } from "@/components/Icons";
import { useArabicForms } from "@/context/ArabicFormsProvider";
import { epochDayToIso, isoToEpochDay, todayIso } from "@/utils/isoDate";
import { hijriMonths, weekdays } from "../constants/hijriNames";
import { FIRST_HIJRI_YEAR, LAST_HIJRI_YEAR } from "../constants/ummAlQura";
import type { HijriDate } from "../interfaces/Hijri";
import type { HijriCalendarProps } from "../interfaces/HijriProps";
import { formatHijri } from "../utils/formatHijri";
import { addHijriMonths, hijriMonthLength, hijriToIso, isoToHijri } from "../utils/hijriCalendar";

const clampIso = (iso: string, min?: string, max?: string): string => {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
};

/** Month grid with roving focus: arrows move by day, Page Up/Down by month, Escape closes. */
export default function HijriCalendar({ value, min, max, onSelect, onClose }: HijriCalendarProps) {
  const { t, locale, dir } = useArabicForms();

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  // `min`/`max` may lie outside the tables, hence the last fallback.
  const [focused, setFocused] = useState<HijriDate>(
    () =>
      isoToHijri(value ?? clampIso(todayIso(), min, max)) ??
      isoToHijri(todayIso()) ?? { year: LAST_HIJRI_YEAR, month: 1, day: 1 },
  );
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(true);

  const { year, month } = focused;
  const days = Array.from({ length: hijriMonthLength(year, month) }, (_, index) => index + 1);
  // 1970-01-01 was a Thursday, the fifth weekday counting from Sunday.
  const firstWeekday = (((isoToEpochDay(hijriToIso({ year, month, day: 1 })!)! + 4) % 7) + 7) % 7;

  const firstYear = Math.max(FIRST_HIJRI_YEAR, (min && isoToHijri(min)?.year) || FIRST_HIJRI_YEAR);
  const lastYear = Math.min(LAST_HIJRI_YEAR, (max && isoToHijri(max)?.year) || LAST_HIJRI_YEAR);
  const years = Array.from({ length: Math.max(1, lastYear - firstYear + 1) }, (_, index) => lastYear - index);
  // Keeps the select truthful when the arrows walk past the allowed years.
  if (!years.includes(year)) years.push(year);

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const isAllowed = (iso: string) => clampIso(iso, min, max) === iso;

  const showMonth = (next: HijriDate | null) => {
    if (next) setFocused(next);
  };

  const goTo = (nextYear: number, nextMonth: number) =>
    setFocused({
      year: nextYear,
      month: nextMonth,
      day: Math.min(focused.day, hijriMonthLength(nextYear, nextMonth)),
    });

  const handleGridKeys = (event: KeyboardEvent) => {
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const backward = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    const steps: Record<string, number> = { [forward]: 1, [backward]: -1, ArrowDown: 7, ArrowUp: -7 };

    let next: HijriDate | null;
    if (event.key in steps) {
      const today = isoToEpochDay(hijriToIso(focused)!)!;
      next = isoToHijri(epochDayToIso(today + steps[event.key]!));
    } else if (event.key === "PageDown" || event.key === "PageUp") {
      next = addHijriMonths(focused, event.key === "PageDown" ? 1 : -1);
    } else {
      return;
    }

    event.preventDefault();
    if (!next) return;
    moveFocus.current = true;
    setFocused(next);
  };

  /**
   * --------------------------------------------------
   *  Mutations
   * --------------------------------------------------
   */
  useEffect(() => {
    // Only after a keyboard move (or on opening): changing the month from the
    // header must leave focus on the header.
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }, [focused]);

  return (
    <div
      role="dialog"
      aria-label={t("Hijri calendar")}
      dir={dir}
      className="af-calendar"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onClose();
      }}
    >
      <div className="af-calendar__header">
        <button
          type="button"
          className="af-icon-button af-flip"
          aria-label={t("Previous month")}
          disabled={!addHijriMonths(focused, -1)}
          onClick={() => showMonth(addHijriMonths(focused, -1))}
        >
          <ChevronIcon />
        </button>
        <select
          aria-label={t("Month")}
          value={month}
          className="af-calendar__select"
          onChange={(event) => goTo(year, Number(event.target.value))}
        >
          {hijriMonths[locale].map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label={t("Year")}
          value={year}
          className="af-calendar__select"
          onChange={(event) => goTo(Number(event.target.value), month)}
        >
          {years.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="af-icon-button af-flip af-flip--end"
          aria-label={t("Next month")}
          disabled={!addHijriMonths(focused, 1)}
          onClick={() => showMonth(addHijriMonths(focused, 1))}
        >
          <ChevronIcon />
        </button>
      </div>

      <div className="af-calendar__grid" aria-hidden>
        {weekdays[locale].map((weekday) => (
          <span key={weekday.long} className="af-calendar__weekday" title={weekday.long}>
            {weekday.short}
          </span>
        ))}
      </div>

      <div ref={grid} className="af-calendar__grid" onKeyDown={handleGridKeys}>
        {days.map((day) => {
          const date = { year, month, day };
          const iso = hijriToIso(date)!;
          return (
            <button
              key={iso}
              type="button"
              className="af-calendar__day"
              style={day === 1 ? { gridColumnStart: firstWeekday + 1 } : undefined}
              tabIndex={day === focused.day ? 0 : -1}
              aria-label={formatHijri(date, { locale, style: "long" })}
              aria-pressed={iso === value}
              aria-current={iso === todayIso() ? "date" : undefined}
              aria-disabled={!isAllowed(iso) || undefined}
              onClick={() => {
                if (isAllowed(iso)) onSelect(iso);
              }}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
