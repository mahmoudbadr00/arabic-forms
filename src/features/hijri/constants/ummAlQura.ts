/**
 * Month lengths of the Umm al-Qura calendar, the official one in Saudi Arabia.
 *
 * It follows astronomical tables, so no arithmetic formula reproduces it. Each
 * entry is one year as twelve bits, Muharram lowest: 1 means 30 days, 0 means
 * 29. Shipping the table keeps results identical on every engine, including
 * those whose `Intl` lacks this calendar. `__tests__/hijriOracle.test.ts`
 * compares every month in it with ICU.
 */

export const FIRST_HIJRI_YEAR = 1318;
export const LAST_HIJRI_YEAR = 1500;

/** 1 Muharram 1318 is 1900-04-30, counted in days from 1970-01-01. */
export const FIRST_HIJRI_EPOCH_DAY = -25448;

export const ummAlQuraYears: readonly number[] = [
  1389, 2906, 1874, 3877, 3722, 3350, 2646, 2741, 1716, 3497, 2962, 2853,
  1611, 2715, 858, 1753, 1492, 3493, 3402, 2709, 1334, 2421, 756, 1769,
  1748, 1705, 1333, 605, 1213, 2490, 948, 2921, 2858, 2645, 1197, 2653,
  730, 1753, 3754, 3732, 3370, 3158, 1198, 2669, 1386, 3413, 3402, 2707,
  1323, 2651, 1338, 1717, 3753, 3410, 3369, 2645, 1197, 1389, 2794, 1764,
  3793, 3490, 2730, 2394, 730, 1465, 2994, 1892, 1737, 1365, 683, 1243,
  2746, 1460, 3497, 3410, 2725, 2349, 621, 2285, 730, 2773, 2725, 2635,
  1175, 2359, 694, 2421, 3433, 3410, 3221, 2347, 603, 1243, 2517, 1490,
  3493, 3402, 2709, 1357, 2733, 938, 3026, 3012, 2953, 2709, 1325, 1453,
  2922, 1748, 3529, 3474, 2726, 2390, 686, 1389, 874, 2901, 2730, 2381,
  1181, 2397, 698, 1461, 1450, 3413, 2714, 2350, 622, 1373, 2778, 1748,
  1701, 2855, 2637, 1197, 1389, 2906, 1876, 3913, 3730, 3366, 2646, 854,
  1717, 2986, 2962, 2853, 1675, 2715, 1370, 2778, 1460, 3497, 2898, 2714,
  1334, 630, 1397, 2802, 1748, 1705, 1365, 685, 1213, 2490, 1396, 2921,
  2898, 2709, 1325, 2653, 1242, 2777, 1714, 3733, 3626, 3222, 2350, 2733,
  1386, 3429, 3402,
];
