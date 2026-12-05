# Bharat Toolkit 🇮🇳

Tiny, zero-dependency, MIT-licensed npm packages for the Indian utilities every
Indian developer ends up rebuilding in every project — Indian number formatting,
PAN/GSTIN/IFSC validation, UPI payment links, and the gazetted holiday calendar.

Every package is plain ESM JavaScript with TypeScript types included, works in
Node 18+ and modern browsers, and ships with tests you can run with nothing but
Node itself (`node --test`).

## Packages

| Package | What it does | Install |
| --- | --- | --- |
| [`india-format`](packages/india-format) | Indian number grouping (`12,34,567`), ₹ formatting, amount-in-words in English and Hindi, compact `1.2 Lakh` style | `npm install india-format` |
| [`india-validate`](packages/india-validate) | Validators for PAN, GSTIN (with the real mod-36 checksum), IFSC, PIN code, mobile number, Aadhaar (Verhoeff checksum) and UPI IDs | `npm install india-validate` |
| [`upi-qr-kit`](packages/upi-qr) | Build and parse NPCI-spec UPI payment URIs (`upi://pay?...`) for QR codes and payment links | `npm install upi-qr-kit` |
| [`india-holidays`](packages/india-holidays) | Central Government gazetted holidays with Hindi names, plus `isHoliday` / `nextHoliday` helpers | `npm install india-holidays` |

## Quick taste

```js
import { formatINR, amountToWords } from 'india-format';
formatINR(1234567.5);        // '₹12,34,567.50'
amountToWords(123456);       // 'One Lakh Twenty Three Thousand Four Hundred Fifty Six'
amountToWords(123456, 'hi'); // 'एक लाख तेईस हज़ार चार सौ छप्पन'

import { isValidGSTIN, isValidPAN } from 'india-validate';
isValidGSTIN('27AAPFU0939F1ZV'); // true  (checksum verified)
isValidPAN('AAAPL1234C');        // true

import { buildUpiUri } from 'upi-qr-kit';
buildUpiUri({ vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49, note: 'Masala chai' });
// 'upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&tn=Masala%20chai&am=49&cu=INR'

import { isHoliday, nextHoliday } from 'india-holidays';
isHoliday('2026-08-15');     // true  (Independence Day)
nextHoliday('2026-08-16');   // { date: '2026-08-26', name: 'Id-e-Milad', ... }
```

## Why

If you build software for India, you write these same helpers again and again:
grouping digits the Indian way (lakh/crore, not million), spelling an amount on
an invoice, checking a GSTIN before saving it, building a UPI link for a QR
code, or asking "is tomorrow a holiday?" before scheduling a delivery. The
existing options are scattered, unmaintained, or pull in heavy dependencies for
a 20-line job.

Bharat Toolkit keeps each job in its own small package:

- **Zero dependencies** — nothing to audit, nothing to break.
- **Correct where it matters** — GSTIN uses the official mod-36 checksum,
  Aadhaar uses the Verhoeff algorithm, UPI URIs follow the NPCI linking spec,
  Hindi amount-words use the proper 0–99 word list with the lakh/crore system.
- **Tested with plain Node** — every package's tests run via `node --test`.
- **Types included** — hand-written `.d.ts` files, no build step.

## Contributing

New contributors are very welcome — this project is deliberately beginner
friendly. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to run the tests and a
list of good first issues (adding a state's holidays, an IFSC bank-name lookup,
more Hindi test cases, and more).

## License

MIT © Manoj Choudhary. See [LICENSE](LICENSE).
