import { FIRST_HIJRI_EPOCH_DAY } from "../constants/ummAlQura";
import { hijriToIso, isoToHijri } from "../utils/hijriCalendar";
import { epochDayToIso } from "@/utils/isoDate";

/** ICU carries its own copy of the Umm al-Qura tables; every single day must agree. */
it("agrees with ICU on every day from 1318 to 1500 AH, and round-trips", () => {
  const icu = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const lastDay = Date.UTC(2077, 10, 16) / 86_400_000;
  const mismatches: string[] = [];

  for (let day = FIRST_HIJRI_EPOCH_DAY; day <= lastDay; day += 1) {
    const iso = epochDayToIso(day);
    const ours = isoToHijri(iso)!;
    const parts = Object.fromEntries(
      icu.formatToParts(day * 86_400_000).map((part) => [part.type, part.value]),
    );
    const same =
      ours.year === Number(parts.year) &&
      ours.month === Number(parts.month) &&
      ours.day === Number(parts.day);
    if (!same || hijriToIso(ours) !== iso) mismatches.push(iso);
  }

  expect(mismatches).toEqual([]);
});
