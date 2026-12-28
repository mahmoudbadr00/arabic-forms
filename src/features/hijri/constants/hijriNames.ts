import type { Locale } from "@/interfaces/Common";

export const hijriMonths: Record<Locale, readonly string[]> = {
  ar: [
    "محرم",
    "صفر",
    "ربيع الأول",
    "ربيع الآخر",
    "جمادى الأولى",
    "جمادى الآخرة",
    "رجب",
    "شعبان",
    "رمضان",
    "شوال",
    "ذو القعدة",
    "ذو الحجة",
  ],
  en: [
    "Muharram",
    "Safar",
    "Rabi al-Awwal",
    "Rabi al-Thani",
    "Jumada al-Ula",
    "Jumada al-Akhirah",
    "Rajab",
    "Shaban",
    "Ramadan",
    "Shawwal",
    "Dhu al-Qadah",
    "Dhu al-Hijjah",
  ],
};

/** Sunday first, matching `Date.getUTCDay()`. */
export const weekdays: Record<Locale, readonly { short: string; long: string }[]> = {
  ar: [
    { short: "ح", long: "الأحد" },
    { short: "ن", long: "الإثنين" },
    { short: "ث", long: "الثلاثاء" },
    { short: "ر", long: "الأربعاء" },
    { short: "خ", long: "الخميس" },
    { short: "ج", long: "الجمعة" },
    { short: "س", long: "السبت" },
  ],
  en: [
    { short: "Su", long: "Sunday" },
    { short: "Mo", long: "Monday" },
    { short: "Tu", long: "Tuesday" },
    { short: "We", long: "Wednesday" },
    { short: "Th", long: "Thursday" },
    { short: "Fr", long: "Friday" },
    { short: "Sa", long: "Saturday" },
  ],
};
