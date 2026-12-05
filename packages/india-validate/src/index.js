/**
 * india-validate — format validators for Indian identifiers.
 *
 * Zero dependencies. Validators return booleans and never throw on bad
 * input — non-strings simply return false. Inputs are trimmed, and
 * PAN/GSTIN/IFSC are upper-cased before checking.
 *
 * Note: these check FORMAT (and checksums where the format has one).
 * They cannot tell you whether an ID was actually issued or belongs to
 * a particular person — that requires the issuing authority's systems.
 */

/* ------------------------------------------------------------------ */
/* PAN                                                                 */
/* ------------------------------------------------------------------ */

// 4th character of a PAN encodes the holder type.
const PAN_HOLDER_TYPES = new Set(['P', 'C', 'H', 'F', 'A', 'T', 'B', 'L', 'J', 'G']);

/**
 * Validate a PAN (Permanent Account Number).
 * Format: 5 letters, 4 digits, 1 letter; the 4th letter must be a valid
 * holder-type code (P=Individual, C=Company, H=HUF, F=Firm, A=AOP,
 * T=Trust, B=BOI, L=Local Authority, J=Artificial Juridical Person,
 * G=Government).
 *
 * @param {string} s
 * @returns {boolean} isValidPAN('AAAPL1234C') === true
 */
export function isValidPAN(s) {
  if (typeof s !== 'string') return false;
  const pan = s.trim().toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) return false;
  return PAN_HOLDER_TYPES.has(pan[3]);
}

/* ------------------------------------------------------------------ */
/* GSTIN                                                               */
/* ------------------------------------------------------------------ */

// GST state codes 01–38.
const GSTIN_STATES = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '25': 'Daman and Diu',
  '26': 'Dadra and Nagar Haveli and Daman and Diu',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh (Old)',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman and Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh',
};

const GSTIN_FORMAT = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const BASE36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Compute the GSTIN check character (15th character) for the first 14
 * characters, using the official mod-36 algorithm: each character's
 * base-36 value is multiplied by a factor alternating 1, 2, 1, 2… from
 * the left; each product contributes quotient + remainder (base 36) to
 * the sum; the check value is (36 − sum mod 36) mod 36.
 *
 * @param {string} base14 - First 14 characters of a GSTIN.
 * @returns {string} The check character, e.g.
 *   computeGSTINCheckChar('27AAPFU0939F1Z') === 'V'
 */
export function computeGSTINCheckChar(base14) {
  if (typeof base14 !== 'string' || base14.length !== 14) {
    throw new TypeError('computeGSTINCheckChar: expected the first 14 characters of a GSTIN');
  }
  const base = base14.toUpperCase();
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const value = BASE36.indexOf(base[i]);
    if (value === -1) {
      throw new TypeError(`computeGSTINCheckChar: invalid character '${base[i]}' at position ${i + 1}`);
    }
    const factor = i % 2 === 0 ? 1 : 2;
    const product = value * factor;
    sum += Math.floor(product / 36) + (product % 36);
  }
  return BASE36[(36 - (sum % 36)) % 36];
}

/**
 * Validate a GSTIN in detail.
 * Checks: 15-character format, state code 01–38, the embedded PAN
 * (including its holder-type letter), and the mod-36 checksum.
 *
 * @param {string} s
 * @returns {{valid: boolean, reason: string|null}}
 */
export function validateGSTIN(s) {
  if (typeof s !== 'string') return { valid: false, reason: 'GSTIN must be a string' };
  const gstin = s.trim().toUpperCase();
  if (gstin.length !== 15) return { valid: false, reason: 'GSTIN must be 15 characters long' };
  if (!GSTIN_FORMAT.test(gstin)) {
    return { valid: false, reason: 'GSTIN format is invalid (expected: 2-digit state code, PAN, entity code, Z, check character)' };
  }
  const stateCode = gstin.slice(0, 2);
  if (!GSTIN_STATES[stateCode]) {
    return { valid: false, reason: `Unknown GST state code '${stateCode}' (expected 01–38)` };
  }
  if (!isValidPAN(gstin.slice(2, 12))) {
    return { valid: false, reason: 'The PAN embedded in the GSTIN is invalid' };
  }
  const expected = computeGSTINCheckChar(gstin.slice(0, 14));
  if (gstin[14] !== expected) {
    return { valid: false, reason: `GSTIN checksum mismatch (expected check character '${expected}')` };
  }
  return { valid: true, reason: null };
}

/**
 * Validate a GSTIN (Goods and Services Tax Identification Number),
 * including its mod-36 checksum.
 *
 * @param {string} s
 * @returns {boolean} isValidGSTIN('27AAPFU0939F1ZV') === true
 */
export function isValidGSTIN(s) {
  return validateGSTIN(s).valid;
}

/**
 * Get the state name from a GSTIN's state code (first 2 digits).
 * Only the format and state code are checked, not the checksum.
 *
 * @param {string} s
 * @returns {string|null} e.g. getGSTINState('27AAPFU0939F1ZV') === 'Maharashtra'
 */
export function getGSTINState(s) {
  if (typeof s !== 'string') return null;
  const gstin = s.trim().toUpperCase();
  if (!GSTIN_FORMAT.test(gstin)) return null;
  return GSTIN_STATES[gstin.slice(0, 2)] ?? null;
}

/* ------------------------------------------------------------------ */
/* IFSC                                                                */
/* ------------------------------------------------------------------ */

/**
 * Validate an IFSC (Indian Financial System Code).
 * Format: 4-letter bank code, a literal '0', then 6 alphanumeric
 * branch characters.
 *
 * @param {string} s
 * @returns {boolean} isValidIFSC('HDFC0001234') === true
 */
export function isValidIFSC(s) {
  if (typeof s !== 'string') return false;
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s.trim().toUpperCase());
}

/* ------------------------------------------------------------------ */
/* PIN code                                                            */
/* ------------------------------------------------------------------ */

/**
 * Validate an Indian PIN code: 6 digits, first digit 1–9.
 *
 * @param {string} s
 * @returns {boolean} isValidPIN('110001') === true
 */
export function isValidPIN(s) {
  if (typeof s !== 'string') return false;
  return /^[1-9][0-9]{5}$/.test(s.trim());
}

/* ------------------------------------------------------------------ */
/* Mobile number                                                       */
/* ------------------------------------------------------------------ */

/**
 * Normalise an Indian mobile number to +91XXXXXXXXXX form.
 * Accepts +91, 91 and 0 prefixes, and ignores spaces and hyphens.
 *
 * @param {string} s
 * @returns {string|null} e.g. normalizeIndianMobile('098765 43210') === '+919876543210',
 *   or null if the number is not a valid Indian mobile number.
 */
export function normalizeIndianMobile(s) {
  if (typeof s !== 'string') return null;
  let digits = s.replace(/[\s-]/g, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (/^91[6-9][0-9]{9}$/.test(digits)) digits = digits.slice(2);
  else if (/^0[6-9][0-9]{9}$/.test(digits)) digits = digits.slice(1);
  if (!/^[6-9][0-9]{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

/**
 * Validate an Indian mobile number: 10 digits starting with 6–9,
 * with optional +91 / 91 / 0 prefix.
 *
 * @param {string} s
 * @returns {boolean} isValidIndianMobile('+91 98765 43210') === true
 */
export function isValidIndianMobile(s) {
  return normalizeIndianMobile(s) !== null;
}

/* ------------------------------------------------------------------ */
/* Aadhaar (Verhoeff checksum)                                         */
/* ------------------------------------------------------------------ */

// Verhoeff algorithm tables (dihedral group D5 multiplication,
// permutation, and inverse). Aadhaar numbers use Verhoeff as their
// check-digit scheme.
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

function verhoeffValid(digits) {
  let c = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = digits.charCodeAt(digits.length - 1 - i) - 48;
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digit]];
  }
  return c === 0;
}

/**
 * Validate an Aadhaar number's FORMAT and Verhoeff checksum:
 * 12 digits, first digit 2–9, last digit is the Verhoeff check digit.
 * Spaces (e.g. '2345 6789 0124') are ignored.
 *
 * Important: this only proves the number is well-formed and free of
 * common transcription errors. It does NOT verify that the number was
 * issued by UIDAI or belongs to any person.
 *
 * @param {string} s
 * @returns {boolean} isValidAadhaar('234567890124') === true
 */
export function isValidAadhaar(s) {
  if (typeof s !== 'string') return false;
  const digits = s.replace(/\s/g, '');
  if (!/^[2-9][0-9]{11}$/.test(digits)) return false;
  return verhoeffValid(digits);
}

/* ------------------------------------------------------------------ */
/* UPI VPA                                                             */
/* ------------------------------------------------------------------ */

/**
 * Validate a UPI Virtual Payment Address (VPA), e.g. 'name@okhdfc'.
 * Rules: local part of 2+ characters (letters, digits, '.', '_', '-';
 * must start and end alphanumeric), '@', then a PSP handle of 2+
 * characters starting with a letter.
 *
 * @param {string} s
 * @returns {boolean} isValidVPA('9876543210@paytm') === true
 */
export function isValidVPA(s) {
  if (typeof s !== 'string') return false;
  const vpa = s.trim();
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]*[a-zA-Z0-9]@[a-zA-Z][a-zA-Z0-9]+$/.test(vpa)
    && vpa.split('@')[0].length >= 2;
}
