/**
 * india-holidays — Indian Central Government gazetted holidays.
 *
 * Zero dependencies. Dates are handled as 'YYYY-MM-DD' strings
 * internally, so there are no timezone surprises; Date objects are
 * read in local time.
 *
 * Source: Department of Personnel & Training (DoPT) gazetted holiday
 * list for 2026. State holidays differ — this is the central list.
 * Islamic festival dates depend on moon sighting and may shift by a
 * day from the gazetted date.
 */

/**
 * @typedef {object} Holiday
 * @property {string} date - 'YYYY-MM-DD'
 * @property {string} name - English name
 * @property {string} hindiName - Hindi name (Devanagari)
 * @property {'gazetted'} type
 * @property {boolean} national - true for Republic Day, Independence Day
 *   and Mahatma Gandhi Jayanti
 */

/** @type {Holiday[]} */
export const HOLIDAYS = [
  // ---- 2026: Central Government gazetted holidays (DoPT list) ----
  { date: '2026-01-26', name: 'Republic Day', hindiName: 'गणतंत्र दिवस', type: 'gazetted', national: true },
  { date: '2026-03-04', name: 'Holi', hindiName: 'होली', type: 'gazetted', national: false },
  { date: '2026-03-21', name: 'Id-ul-Fitr', hindiName: 'ईद-उल-फ़ितर', type: 'gazetted', national: false },
  { date: '2026-03-26', name: 'Ram Navami', hindiName: 'राम नवमी', type: 'gazetted', national: false },
  { date: '2026-03-31', name: 'Mahavir Jayanti', hindiName: 'महावीर जयंती', type: 'gazetted', national: false },
  { date: '2026-04-03', name: 'Good Friday', hindiName: 'गुड फ्राइडे', type: 'gazetted', national: false },
  { date: '2026-05-01', name: 'Buddha Purnima', hindiName: 'बुद्ध पूर्णिमा', type: 'gazetted', national: false },
  { date: '2026-05-27', name: 'Id-ul-Zuha (Bakrid)', hindiName: 'ईद-उल-जुहा', type: 'gazetted', national: false },
  { date: '2026-06-26', name: 'Muharram', hindiName: 'मुहर्रम', type: 'gazetted', national: false },
  { date: '2026-08-15', name: 'Independence Day', hindiName: 'स्वतंत्रता दिवस', type: 'gazetted', national: true },
  { date: '2026-08-26', name: 'Id-e-Milad', hindiName: 'ईद-ए-मिलाद', type: 'gazetted', national: false },
  { date: '2026-09-04', name: 'Janmashtami', hindiName: 'जन्माष्टमी', type: 'gazetted', national: false },
  { date: '2026-10-02', name: 'Mahatma Gandhi Jayanti', hindiName: 'गांधी जयंती', type: 'gazetted', national: true },
  { date: '2026-10-20', name: 'Dussehra', hindiName: 'दशहरा', type: 'gazetted', national: false },
  { date: '2026-11-08', name: 'Diwali (Deepavali)', hindiName: 'दिवाली', type: 'gazetted', national: false },
  { date: '2026-11-24', name: 'Guru Nanak Jayanti', hindiName: 'गुरु नानक जयंती', type: 'gazetted', national: false },
  { date: '2026-12-25', name: 'Christmas Day', hindiName: 'क्रिसमस', type: 'gazetted', national: false },
  // ---- 2027: fixed-date holidays only. Festival dates are added once
  // the DoPT gazette for 2027 publishes them. ----
  { date: '2027-01-26', name: 'Republic Day', hindiName: 'गणतंत्र दिवस', type: 'gazetted', national: true },
  { date: '2027-08-15', name: 'Independence Day', hindiName: 'स्वतंत्रता दिवस', type: 'gazetted', national: true },
  { date: '2027-10-02', name: 'Mahatma Gandhi Jayanti', hindiName: 'गांधी जयंती', type: 'gazetted', national: true },
  { date: '2027-12-25', name: 'Christmas Day', hindiName: 'क्रिसमस', type: 'gazetted', national: false },
];

const BY_DATE = new Map(HOLIDAYS.map((h) => [h.date, h]));

/** Normalise a Date or 'YYYY-MM-DD' string to a 'YYYY-MM-DD' string (local time). */
function toDateString(input, fnName) {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new TypeError(`${fnName}: invalid Date`);
    }
    const y = input.getFullYear();
    const m = String(input.getMonth() + 1).padStart(2, '0');
    const d = String(input.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof input === 'string') {
    const s = input.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      throw new TypeError(`${fnName}: expected a 'YYYY-MM-DD' string or Date, got '${input}'`);
    }
    const [y, m, d] = s.split('-').map(Number);
    const check = new Date(y, m - 1, d);
    if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== d) {
      throw new TypeError(`${fnName}: '${input}' is not a real calendar date`);
    }
    return s;
  }
  throw new TypeError(`${fnName}: expected a 'YYYY-MM-DD' string or Date, got ${typeof input}`);
}

/**
 * All holidays in a year, in date order.
 *
 * @param {number} year
 * @returns {Holiday[]} e.g. getHolidays(2026) returns 17 entries.
 *   Years without data return an empty array.
 */
export function getHolidays(year) {
  if (!Number.isInteger(year)) {
    throw new TypeError(`getHolidays: year must be an integer, got ${year}`);
  }
  const prefix = `${year}-`;
  return HOLIDAYS.filter((h) => h.date.startsWith(prefix)).map((h) => ({ ...h }));
}

/**
 * The holiday on a date, or null if it is not a gazetted holiday.
 *
 * @param {string|Date} date - 'YYYY-MM-DD' or a Date (read in local time).
 * @returns {Holiday|null} e.g. getHoliday('2026-11-08').name === 'Diwali (Deepavali)'
 */
export function getHoliday(date) {
  const key = toDateString(date, 'getHoliday');
  const entry = BY_DATE.get(key);
  return entry ? { ...entry } : null;
}

/**
 * Is this date a gazetted holiday?
 *
 * @param {string|Date} date - 'YYYY-MM-DD' or a Date (read in local time).
 * @returns {boolean} isHoliday('2026-08-15') === true
 */
export function isHoliday(date) {
  return getHoliday(date) !== null;
}

/**
 * The next holiday strictly after the given date (defaults to today).
 *
 * @param {string|Date} [from] - 'YYYY-MM-DD' or a Date. Defaults to today.
 * @returns {Holiday|null} e.g. nextHoliday('2026-08-16').date === '2026-08-26'.
 *   Returns null when no later holiday is in the dataset.
 */
export function nextHoliday(from = new Date()) {
  const key = toDateString(from, 'nextHoliday');
  const entry = HOLIDAYS.find((h) => h.date > key);
  return entry ? { ...entry } : null;
}

/**
 * All holidays between two dates, inclusive of both ends.
 *
 * @param {string|Date} start
 * @param {string|Date} end
 * @returns {Holiday[]} e.g. holidaysInRange('2026-03-01', '2026-03-31')
 *   returns the 4 March 2026 holidays.
 */
export function holidaysInRange(start, end) {
  const from = toDateString(start, 'holidaysInRange');
  const to = toDateString(end, 'holidaysInRange');
  if (from > to) {
    throw new RangeError(`holidaysInRange: start '${from}' is after end '${to}'`);
  }
  return HOLIDAYS.filter((h) => h.date >= from && h.date <= to).map((h) => ({ ...h }));
}
