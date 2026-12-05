export interface Holiday {
  /** 'YYYY-MM-DD' */
  date: string;
  /** English name */
  name: string;
  /** Hindi name (Devanagari) */
  hindiName: string;
  type: 'gazetted';
  /** true for Republic Day, Independence Day and Mahatma Gandhi Jayanti */
  national: boolean;
}

/** All holidays in the dataset, in date order. */
export declare const HOLIDAYS: Holiday[];

/**
 * All holidays in a year, in date order. Years without data return [].
 * @example getHolidays(2026).length // 17
 */
export declare function getHolidays(year: number): Holiday[];

/**
 * The holiday on a date, or null. Accepts 'YYYY-MM-DD' or a Date
 * (read in local time).
 * @example getHoliday('2026-11-08')?.name // 'Diwali (Deepavali)'
 */
export declare function getHoliday(date: string | Date): Holiday | null;

/**
 * Is this date a gazetted holiday?
 * @example isHoliday('2026-08-15') // true
 */
export declare function isHoliday(date: string | Date): boolean;

/**
 * The next holiday strictly after the given date (defaults to today),
 * or null when no later holiday is in the dataset.
 * @example nextHoliday('2026-08-16')?.date // '2026-08-26'
 */
export declare function nextHoliday(from?: string | Date): Holiday | null;

/**
 * All holidays between two dates, inclusive of both ends.
 * @example holidaysInRange('2026-03-01', '2026-03-31').length // 4
 */
export declare function holidaysInRange(start: string | Date, end: string | Date): Holiday[];
