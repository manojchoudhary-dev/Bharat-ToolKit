/**
 * upi-qr — build and parse NPCI-spec UPI payment URIs (upi://pay?...).
 *
 * Zero dependencies. This package produces the URI string that goes
 * inside a UPI QR code or payment link; rendering the QR image itself
 * is left to a QR library of your choice (see the README for a pairing
 * example with the `qrcode` package).
 *
 * Parameter order follows the NPCI UPI Linking Specification:
 * pa, pn, mc, tid, tr, tn, am, mam, cu, url.
 */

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

function assertAmount(value, field) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`buildUpiUri: ${field} must be a finite number`);
  }
  if (value <= 0) {
    throw new TypeError(`buildUpiUri: ${field} must be greater than 0`);
  }
  if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-9) {
    throw new TypeError(`buildUpiUri: ${field} must have at most 2 decimal places`);
  }
}

function formatAmount(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function assertOptionalString(value, field, { maxLength } = {}) {
  if (value === undefined) return;
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`buildUpiUri: ${field} must be a non-empty string`);
  }
  if (maxLength && value.length > maxLength) {
    throw new TypeError(`buildUpiUri: ${field} must be at most ${maxLength} characters`);
  }
}

/**
 * Build a UPI payment URI per the NPCI UPI Linking Specification.
 *
 * @param {object} options
 * @param {string} options.vpa - Payee VPA (pa), e.g. 'chai@okhdfc'. Required.
 * @param {string} options.name - Payee name (pn) shown in the payer's app. Required.
 * @param {number} [options.amount] - Amount (am) in rupees; > 0, max 2 decimals.
 *   Omit for a static QR where the payer enters the amount.
 * @param {string} [options.note] - Transaction note (tn).
 * @param {string} [options.txnRef] - Transaction reference (tr), max 35 chars.
 * @param {string} [options.txnId] - Transaction ID (tid), max 35 chars.
 * @param {string} [options.merchantCode] - Merchant category code (mc).
 * @param {number} [options.minAmount] - Minimum amount (mam); must not exceed amount.
 * @param {string} [options.currency='INR'] - Currency code (cu).
 * @param {string} [options.url] - Reference URL (url); must be http(s).
 * @returns {string} e.g.
 *   buildUpiUri({ vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49 })
 *   === 'upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&am=49&cu=INR'
 */
export function buildUpiUri(options = {}) {
  const {
    vpa, name, amount, note, txnRef, txnId,
    merchantCode, minAmount, currency = 'INR', url,
  } = options;

  if (!isValidVPA(vpa)) {
    throw new TypeError(`buildUpiUri: invalid vpa '${vpa}' (expected a UPI address like 'name@okhdfc')`);
  }
  if (typeof name !== 'string' || name.trim() === '') {
    throw new TypeError('buildUpiUri: name (payee name) is required and must be a non-empty string');
  }
  if (amount !== undefined) assertAmount(amount, 'amount');
  if (minAmount !== undefined) assertAmount(minAmount, 'minAmount');
  if (amount !== undefined && minAmount !== undefined && minAmount > amount) {
    throw new TypeError('buildUpiUri: minAmount must not exceed amount');
  }
  assertOptionalString(note, 'note');
  assertOptionalString(txnRef, 'txnRef', { maxLength: 35 });
  assertOptionalString(txnId, 'txnId', { maxLength: 35 });
  assertOptionalString(merchantCode, 'merchantCode');
  if (typeof currency !== 'string' || !/^[A-Za-z]{3}$/.test(currency)) {
    throw new TypeError(`buildUpiUri: currency must be a 3-letter code, got '${currency}'`);
  }
  if (url !== undefined) {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      throw new TypeError(`buildUpiUri: url is not a valid URL: '${url}'`);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new TypeError('buildUpiUri: url must use http or https');
    }
  }

  // NPCI parameter order: pa, pn, mc, tid, tr, tn, am, mam, cu, url
  const params = [];
  const add = (key, value) => params.push(`${key}=${encodeURIComponent(value)}`);
  add('pa', vpa.trim());
  add('pn', name.trim());
  if (merchantCode !== undefined) add('mc', merchantCode);
  if (txnId !== undefined) add('tid', txnId);
  if (txnRef !== undefined) add('tr', txnRef);
  if (note !== undefined) add('tn', note);
  if (amount !== undefined) add('am', formatAmount(amount));
  if (minAmount !== undefined) add('mam', formatAmount(minAmount));
  add('cu', currency.toUpperCase());
  if (url !== undefined) add('url', url);

  return `upi://pay?${params.join('&')}`;
}

/**
 * Parse a UPI payment URI into its fields.
 *
 * @param {string} uri - e.g. 'upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&am=49&cu=INR'
 * @returns {{vpa: string, name: string|null, amount: number|null,
 *   minAmount: number|null, note: string|null, txnRef: string|null,
 *   txnId: string|null, merchantCode: string|null, currency: string,
 *   url: string|null}}
 * @throws {TypeError} If the URI is not a upi://pay URI or has no valid pa.
 */
export function parseUpiUri(uri) {
  if (typeof uri !== 'string') {
    throw new TypeError(`parseUpiUri: expected a string, got ${typeof uri}`);
  }
  let parsed;
  try {
    parsed = new URL(uri.trim());
  } catch {
    throw new TypeError(`parseUpiUri: not a valid URI: '${uri}'`);
  }
  if (parsed.protocol !== 'upi:' || parsed.hostname !== 'pay') {
    throw new TypeError(`parseUpiUri: expected a upi://pay URI, got '${uri}'`);
  }
  const q = parsed.searchParams;
  const vpa = q.get('pa');
  if (!vpa || !isValidVPA(vpa)) {
    throw new TypeError('parseUpiUri: URI has no valid pa (payee VPA) parameter');
  }
  const numberOrNull = (key) => {
    const raw = q.get(key);
    if (raw === null) return null;
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      throw new TypeError(`parseUpiUri: parameter '${key}' is not a number: '${raw}'`);
    }
    return value;
  };
  return {
    vpa,
    name: q.get('pn'),
    amount: numberOrNull('am'),
    minAmount: numberOrNull('mam'),
    note: q.get('tn'),
    txnRef: q.get('tr'),
    txnId: q.get('tid'),
    merchantCode: q.get('mc'),
    currency: (q.get('cu') ?? 'INR').toUpperCase(),
    url: q.get('url'),
  };
}
