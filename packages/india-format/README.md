# india-format

Indian number & money formatting for JavaScript — lakh/crore digit grouping,
₹ formatting, amount-in-words in English **and Hindi**, and compact
`1.2 Lakh`-style numbers. Zero dependencies, ESM, TypeScript types included.

Part of [Bharat Toolkit](https://github.com/manojchoudhary-dev/Bharat-ToolKit).

## Install

```bash
npm install india-format
```

## Usage

```js
import {
  formatIndianNumber,
  formatINR,
  parseIndianNumber,
  amountToWords,
  compactIndian,
} from 'india-format';

formatIndianNumber(1234567);          // '12,34,567'
formatIndianNumber(1234567.891, { decimals: 2 }); // '12,34,567.89'
formatIndianNumber(-987654321);       // '-98,76,54,321'

formatINR(1234567.5);                 // '₹12,34,567.50'
formatINR(1000, { symbol: false, decimals: 0 }); // '1,000'

parseIndianNumber('₹12,34,567.50');   // 1234567.5

amountToWords(123456);
// 'One Lakh Twenty Three Thousand Four Hundred Fifty Six'
amountToWords(1234.56);
// 'One Thousand Two Hundred Thirty Four and Fifty Six Paise'
amountToWords(123456, 'hi');
// 'एक लाख तेईस हज़ार चार सौ छप्पन'

compactIndian(120000);                // '1.2 Lakh'
compactIndian(34000000);              // '3.4 Crore'
compactIndian(5600);                  // '5.6 Thousand'
```

## API

| Function | Description |
| --- | --- |
| `formatIndianNumber(n, { decimals? })` | Indian digit grouping: last 3 digits, then pairs. Without `decimals`, the number's own fractional digits are kept. |
| `formatINR(n, { decimals = 2, symbol = true })` | Rupees formatting with `₹` prefix. Negatives render as `-₹500.00`. |
| `parseIndianNumber(str)` | Strips `₹`, commas and spaces, returns a number (`NaN` if not numeric). |
| `amountToWords(n, lang = 'en')` | Indian-system words (thousand → lakh → crore). Fractional part is spoken as paise. `lang` is `'en'` or `'hi'` (Devanagari). Supports 0 to 99,99,99,999; negatives get a "Minus"/"माइनस" prefix. |
| `compactIndian(n)` | Compact form: `5.6 Thousand`, `1.2 Lakh`, `3.4 Crore`. Numbers under 1,000 are returned grouped as-is. |

All functions throw `TypeError` on non-number input and `RangeError` on
out-of-range values, so bad data fails loudly instead of printing `₹NaN` on an
invoice.

## Why not `Intl.NumberFormat('en-IN')`?

`Intl` handles grouping well, but it can't spell amounts in words (required on
cheques and many Indian invoices), doesn't parse Indian-formatted strings
back, and has no compact lakh/crore form. This package covers all four jobs
in one tiny import, with identical output in every runtime.

## License

MIT © Manoj Choudhary
