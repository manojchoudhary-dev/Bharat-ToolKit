/**
 * india-format — Indian number & money formatting utilities.
 *
 * Zero dependencies. Works in Node 18+ and modern browsers.
 */

/* ------------------------------------------------------------------ */
/* Word tables                                                         */
/* ------------------------------------------------------------------ */

const EN_ONES = [
  'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight',
  'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
  'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const EN_TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy',
  'Eighty', 'Ninety',
];

// Hindi number words 0–99 (standard written Hindi).
const HI_WORDS = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
  'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
  'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे',
];

const MAX_WORDS_VALUE = 9999999999; // 99,99,99,999 — just under 1,000 crore

/* ------------------------------------------------------------------ */
/* Internal helpers                                                    */
/* ------------------------------------------------------------------ */

function assertFiniteNumber(value, fnName) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${fnName}: expected a finite number, got ${typeof value === 'number' ? value : typeof value}`);
  }
}

/** Group an integer string the Indian way: last 3 digits, then pairs. */
function groupIndian(intStr) {
  if (intStr.length <= 3) return intStr;
  const last3 = intStr.slice(-3);
  let rest = intStr.slice(0, -3);
  const parts = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest.length > 0) parts.unshift(rest);
  return [...parts, last3].join(',');
}

function enBelow100(n) {
  if (n < 20) return EN_ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return ones === 0 ? EN_TENS[tens] : `${EN_TENS[tens]} ${EN_ONES[ones]}`;
}

function enBelow1000(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (hundreds > 0) parts.push(`${EN_ONES[hundreds]} Hundred`);
  if (rest > 0) parts.push(enBelow100(rest));
  return parts.join(' ');
}

function enWords(n) {
  // n is a non-negative integer <= MAX_WORDS_VALUE
  if (n === 0) return 'Zero';
  const parts = [];
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  if (crore > 0) parts.push(`${enBelow1000(crore)} Crore`);
  if (lakh > 0) parts.push(`${enBelow100(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${enBelow100(thousand)} Thousand`);
  if (rest > 0) parts.push(enBelow1000(rest));
  return parts.join(' ');
}

function hiBelow1000(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (hundreds > 0) parts.push(`${HI_WORDS[hundreds]} सौ`);
  if (rest > 0) parts.push(HI_WORDS[rest]);
  return parts.join(' ');
}

function hiWords(n) {
  if (n === 0) return 'शून्य';
  const parts = [];
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  if (crore > 0) parts.push(`${hiBelow1000(crore)} करोड़`);
  if (lakh > 0) parts.push(`${HI_WORDS[lakh]} लाख`);
  if (thousand > 0) parts.push(`${HI_WORDS[thousand]} हज़ार`);
  if (rest > 0) parts.push(hiBelow1000(rest));
  return parts.join(' ');
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/**
 * Format a number with Indian digit grouping (lakh/crore style).
 *
 * @param {number} n - The number to format.
 * @param {{decimals?: number}} [options] - `decimals`: fixed digits after the
 *   decimal point. When omitted, the number's own fractional digits are kept.
 * @returns {string} e.g. formatIndianNumber(1234567) === '12,34,567'
 */
export function formatIndianNumber(n, options = {}) {
  assertFiniteNumber(n, 'formatIndianNumber');
  const { decimals } = options;
  if (decimals !== undefined && (!Number.isInteger(decimals) || decimals < 0 || decimals > 100)) {
    throw new RangeError('formatIndianNumber: decimals must be an integer between 0 and 100');
  }
  const negative = n < 0;
  const abs = Math.abs(n);
  let intPart;
  let fracPart = '';
  if (decimals !== undefined) {
    const fixed = abs.toFixed(decimals);
    [intPart, fracPart = ''] = fixed.split('.');
  } else if (Number.isInteger(abs)) {
    intPart = String(abs);
  } else {
    const raw = String(abs);
    if (raw.includes('e') || raw.includes('E')) {
      [intPart, fracPart = ''] = abs.toFixed(2).split('.');
    } else {
      [intPart, fracPart = ''] = raw.split('.');
    }
  }
  const grouped = groupIndian(intPart);
  return `${negative ? '-' : ''}${grouped}${fracPart ? `.${fracPart}` : ''}`;
}

/**
 * Format a number as Indian Rupees.
 *
 * @param {number} n - Amount in rupees.
 * @param {{decimals?: number, symbol?: boolean}} [options]
 *   `decimals` defaults to 2. `symbol` defaults to true (prefix '₹').
 * @returns {string} e.g. formatINR(1234567.5) === '₹12,34,567.50'
 */
export function formatINR(n, options = {}) {
  assertFiniteNumber(n, 'formatINR');
  const { decimals = 2, symbol = true } = options;
  const formatted = formatIndianNumber(Math.abs(n), { decimals });
  return `${n < 0 ? '-' : ''}${symbol ? '₹' : ''}${formatted}`;
}

/**
 * Parse an Indian-formatted number string back to a number.
 * Strips the ₹ symbol, commas and whitespace.
 *
 * @param {string} str - e.g. '₹12,34,567.50'
 * @returns {number} The parsed number, or NaN if the string is not numeric.
 */
export function parseIndianNumber(str) {
  if (typeof str !== 'string') {
    throw new TypeError(`parseIndianNumber: expected a string, got ${typeof str}`);
  }
  const cleaned = str.replace(/₹/g, '').replace(/,/g, '').replace(/\s+/g, '').trim();
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return NaN;
  return Number(cleaned);
}

/**
 * Convert an amount to words using the Indian numbering system
 * (thousand → lakh → crore), as written on cheques and invoices.
 *
 * @param {number} n - Amount in rupees. Fractional part is spoken as paise.
 *   Supported range: 0 to 99,99,99,999 (just under 1,000 crore); negatives
 *   are prefixed with "Minus"/"माइनस".
 * @param {'en'|'hi'} [lang='en'] - 'en' for English, 'hi' for Hindi (Devanagari).
 * @returns {string} e.g. amountToWords(123456) ===
 *   'One Lakh Twenty Three Thousand Four Hundred Fifty Six'
 */
export function amountToWords(n, lang = 'en') {
  assertFiniteNumber(n, 'amountToWords');
  if (lang !== 'en' && lang !== 'hi') {
    throw new RangeError(`amountToWords: lang must be 'en' or 'hi', got '${lang}'`);
  }
  const negative = n < 0;
  const abs = Math.abs(n);
  const rupees = Math.floor(abs);
  const paise = Math.round((abs - rupees) * 100);
  if (rupees > MAX_WORDS_VALUE) {
    throw new RangeError('amountToWords: amount exceeds supported maximum of 99,99,99,999');
  }
  const words = lang === 'hi' ? hiWords : enWords;
  const paiseWord = lang === 'hi'
    ? (paise === 1 ? 'एक पैसा' : `${HI_WORDS[paise]} पैसे`)
    : (paise === 1 ? 'One Paisa' : `${enBelow100(paise)} Paise`);
  const andWord = lang === 'hi' ? 'और' : 'and';
  const minusWord = lang === 'hi' ? 'माइनस' : 'Minus';

  let result;
  if (rupees === 0 && paise === 0) {
    result = words(0);
  } else if (rupees === 0) {
    result = paiseWord;
  } else if (paise === 0) {
    result = words(rupees);
  } else {
    result = `${words(rupees)} ${andWord} ${paiseWord}`;
  }
  return negative ? `${minusWord} ${result}` : result;
}

/**
 * Compact Indian representation, e.g. for dashboards and counters.
 *
 * @param {number} n - The number to compact.
 * @returns {string} e.g. compactIndian(120000) === '1.2 Lakh',
 *   compactIndian(34000000) === '3.4 Crore', compactIndian(999) === '999'
 */
export function compactIndian(n) {
  assertFiniteNumber(n, 'compactIndian');
  const abs = Math.abs(n);
  const trim = (v) => {
    const s = v.toFixed(1);
    return s.endsWith('.0') ? s.slice(0, -2) : s;
  };
  if (abs >= 1e7) return `${trim(n / 1e7)} Crore`;
  if (abs >= 1e5) return `${trim(n / 1e5)} Lakh`;
  if (abs >= 1e3) return `${trim(n / 1e3)} Thousand`;
  return formatIndianNumber(n);
}
