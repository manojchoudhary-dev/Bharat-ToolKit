# india-validate

Format validators for Indian identifiers — PAN, GSTIN (with the real mod-36
checksum), IFSC, PIN code, mobile numbers, Aadhaar (Verhoeff checksum) and
UPI VPAs. Zero dependencies, ESM, TypeScript types included.

Part of [Bharat Toolkit](https://github.com/manojchoudhary-dev/Bharat-ToolKit).

## Install

```bash
npm install india-validate
```

## Usage

```js
import {
  isValidPAN,
  isValidGSTIN,
  validateGSTIN,
  getGSTINState,
  isValidIFSC,
  isValidPIN,
  isValidIndianMobile,
  normalizeIndianMobile,
  isValidAadhaar,
  isValidVPA,
} from 'india-validate';

isValidPAN('AAAPL1234C');            // true
isValidPAN('ABCDE1234F');            // false — 'D' is not a PAN holder type

isValidGSTIN('27AAPFU0939F1ZV');     // true  (mod-36 checksum verified)
isValidGSTIN('27AAPFU0939F1ZU');     // false (checksum mismatch)
validateGSTIN('27AAPFU0939F1ZU');
// { valid: false, reason: "GSTIN checksum mismatch (expected check character 'V')" }
getGSTINState('27AAPFU0939F1ZV');    // 'Maharashtra'

isValidIFSC('HDFC0001234');          // true
isValidPIN('110001');                // true

isValidIndianMobile('+91 98765 43210'); // true
normalizeIndianMobile('098765 43210');  // '+919876543210'

isValidAadhaar('234567890124');      // true  (Verhoeff check digit ok)
isValidAadhaar('234567890125');      // false

isValidVPA('9876543210@paytm');      // true
```

## API

| Function | Description |
| --- | --- |
| `isValidPAN(s)` | PAN format + 4th-letter holder-type check (P, C, H, F, A, T, B, L, J, G). Case-insensitive. |
| `isValidGSTIN(s)` | Full GSTIN check: format, state code 01–38, embedded PAN validity, and the official mod-36 checksum on the 15th character. |
| `validateGSTIN(s)` | Same checks as `isValidGSTIN`, returns `{ valid, reason }` so forms can show *why* it failed. |
| `computeGSTINCheckChar(base14)` | The mod-36 check character for the first 14 GSTIN characters. `computeGSTINCheckChar('27AAPFU0939F1Z')` → `'V'`. |
| `getGSTINState(s)` | State name from the GSTIN's 2-digit state code, or `null`. Format + code only (no checksum). |
| `isValidIFSC(s)` | 4-letter bank code + `0` + 6 alphanumeric branch characters. |
| `isValidPIN(s)` | 6 digits, first digit 1–9. |
| `isValidIndianMobile(s)` | 10 digits starting 6–9; `+91`, `91` and `0` prefixes and spaces/hyphens accepted. |
| `normalizeIndianMobile(s)` | Canonical `+91XXXXXXXXXX`, or `null` if invalid. |
| `isValidAadhaar(s)` | 12 digits, first digit 2–9, Verhoeff checksum. Spaces ignored. |
| `isValidVPA(s)` | UPI address shape: local part (letters/digits/`.`/`_`/`-`, starting and ending alphanumeric) `@` PSP handle. |

All boolean validators return `false` for non-string input instead of
throwing, so they're safe to call directly on form values.

## Important: format ≠ identity

These functions verify that an identifier is *well-formed* and, where the
format carries a checksum (GSTIN, Aadhaar), free of common typing errors.
They do **not** verify that a PAN/GSTIN/Aadhaar number was actually issued,
is active, or belongs to the person presenting it. For that, use the
official verification services (Income Tax e-filing, GST portal, UIDAI).

## License

MIT © Manoj Choudhary
