# upi-qr-kit

Build and parse NPCI-spec UPI payment URIs (`upi://pay?...`) — the string
that goes inside every UPI QR code and payment link. Zero dependencies,
ESM, TypeScript types included.

Part of [Bharat Toolkit](https://github.com/manojchoudhary-dev/Bharat-ToolKit).

## Install

```bash
npm install upi-qr-kit
```

## Usage

```js
import { buildUpiUri, parseUpiUri, isValidVPA } from 'upi-qr-kit';

buildUpiUri({ vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49 });
// 'upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&am=49&cu=INR'

buildUpiUri({
  vpa: 'shop@okaxis',
  name: 'Shop',
  merchantCode: '5411',
  txnRef: 'ORDER-9',
  note: 'Groceries',
  amount: 250.5,
});
// 'upi://pay?pa=shop%40okaxis&pn=Shop&mc=5411&tr=ORDER-9&tn=Groceries&am=250.50&cu=INR'

// Static QR (payer types the amount): just omit `amount`.
buildUpiUri({ vpa: 'donate@ybl', name: 'Trust & Care' });
// 'upi://pay?pa=donate%40ybl&pn=Trust%20%26%20Care&cu=INR'

parseUpiUri('upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&am=49&cu=INR');
// { vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49, minAmount: null,
//   note: null, txnRef: null, txnId: null, merchantCode: null,
//   currency: 'INR', url: null }

isValidVPA('9876543210@paytm'); // true
```

## Rendering the QR code

This package intentionally does **not** bundle a QR renderer — pair it with
any QR library. With [`qrcode`](https://www.npmjs.com/package/qrcode):

```bash
npm install qrcode
```

```js
import QRCode from 'qrcode';
import { buildUpiUri } from 'upi-qr-kit';

const uri = buildUpiUri({ vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49 });

// Node: save a PNG file
await QRCode.toFile('chai-qr.png', uri);

// Browser / server: get a data URL for an <img> tag
const dataUrl = await QRCode.toDataURL(uri);
document.querySelector('#qr').src = dataUrl;
```

Because the URI is just a string, the same code works for payment links:
`<a href={uri}>Pay with UPI</a>` opens the payer's UPI app on mobile.

## API

### `buildUpiUri(options)` → string

| Option | NPCI param | Required | Notes |
| --- | --- | --- | --- |
| `vpa` | `pa` | yes | Payee UPI address; validated with `isValidVPA` |
| `name` | `pn` | yes | Payee name shown in the payer's app |
| `merchantCode` | `mc` | no | Merchant category code |
| `txnId` | `tid` | no | Transaction ID, max 35 chars |
| `txnRef` | `tr` | no | Transaction reference, max 35 chars |
| `note` | `tn` | no | Transaction note |
| `amount` | `am` | no | Rupees; > 0, max 2 decimals. Omit for static QRs |
| `minAmount` | `mam` | no | Minimum amount; must not exceed `amount` |
| `currency` | `cu` | no | 3-letter code, default `'INR'` |
| `url` | `url` | no | Reference URL, http(s) only |

Parameters are emitted in NPCI order (`pa, pn, mc, tid, tr, tn, am, mam, cu,
url`) and percent-encoded. Invalid input throws a `TypeError` naming the
offending field — a malformed QR that silently fails at the till is worse
than an error at build time.

### `parseUpiUri(uri)` → object

Parses a `upi://pay` URI into
`{ vpa, name, amount, minAmount, note, txnRef, txnId, merchantCode, currency, url }`.
Amounts come back as numbers; absent fields are `null` (currency defaults to
`'INR'`). Throws `TypeError` for non-UPI URIs, a missing/invalid `pa`, or a
non-numeric amount.

### `isValidVPA(s)` → boolean

Checks UPI address shape: a 2+ character local part (letters, digits, `.`,
`_`, `-`; starting and ending alphanumeric), `@`, and a PSP handle starting
with a letter.

## A note on payment confirmation

A UPI QR/link only *initiates* payment in the payer's app — by itself it
cannot tell you whether the payment succeeded. For order confirmation you
need a payment gateway or your bank's merchant callbacks. This package
covers the link-building half correctly and completely.

## License

MIT © Manoj Choudhary
