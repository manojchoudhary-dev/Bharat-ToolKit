# Contributing to Bharat Toolkit

Thanks for stopping by! This project is built to be friendly to first-time
contributors. You don't need any build tools — just Node 18 or newer.

## Running the tests

Each package uses Node's built-in test runner. No `npm install` needed:

```bash
cd packages/india-format
node --test
```

Or run everything from the repo root:

```bash
npm test
```

A change is ready when all tests pass. If you add a feature, please add a test
for it in the package's `test/index.test.js` using `node:test` and
`node:assert/strict` — no external test libraries, please (zero dependencies
is the whole point).

## Project layout

```
packages/
  india-format/     Indian number & money formatting
  india-validate/   PAN, GSTIN, IFSC, PIN, mobile, Aadhaar, VPA validators
  upi-qr/           UPI payment URI builder/parser
  india-holidays/   Gazetted holiday data + helpers
```

Each package has `src/index.js` (the code), `src/index.d.ts` (TypeScript
types — update these when you change the API), a `README.md` with runnable
examples, and tests.

## How to add things

### Add a validator (india-validate)

1. Write the function in `packages/india-validate/src/index.js`. Validators
   take a string and return a boolean; return `false` for non-string input
   instead of throwing.
2. Export it, add its type to `src/index.d.ts`.
3. Add tests with at least one valid and two invalid examples.
4. Document it in the package README with a runnable example and its output.

### Add a holiday year (india-holidays)

1. Get the official list from the Department of Personnel & Training (DoPT)
   gazette notification for that year — don't copy dates from random websites.
2. Add entries to the `HOLIDAYS` array in
   `packages/india-holidays/src/index.js` in the existing shape:
   `{ date: 'YYYY-MM-DD', name, hindiName, type: 'gazetted', national }`.
3. Only add festival dates once the gazette publishes them. Fixed national
   holidays (26 Jan, 15 Aug, 2 Oct, 25 Dec) can be added any time.
4. Add a test asserting one of the new dates.

### Fix or improve Hindi words (india-format)

The 0–99 Hindi word list lives at the top of
`packages/india-format/src/index.js`. If you spot a spelling that differs from
standard Hindi, open an issue or PR with a reference — regional spellings vary
(पाँच vs पांच), and we follow the most common written form.

## Good first issues

Looking for a place to start? These are real, wanted improvements:

- **Add state holidays for one state** (e.g. Maharashtra or Tamil Nadu public
  holidays) to `india-holidays`, with the state gazette as the source.
- **Add 2027 festival dates** to `india-holidays` once the DoPT gazette for
  2027 is published.
- **IFSC bank-name lookup** in `india-validate`: map the first 4 IFSC letters
  to bank names (HDFC, SBIN, ICIC, …) as a new `getBankFromIFSC` function.
- **More Hindi amount-words tests** in `india-format` — especially numbers
  between 1,000 and 99,999 and paise cases.
- **React example in the `upi-qr` README** showing a QR code component paired
  with the `qrcode` package.
- **Vehicle registration validator** (`MH12AB1234` style) for `india-validate`.
- **Driving licence format validator** for `india-validate`.
- **`formatINR` compact option** (e.g. `₹1.2 Lakh`) in `india-format`.
- **Tamil / Bengali / Marathi amount words** in `india-format` — one language
  per PR is perfect.
- **PIN-code circle lookup** in `india-validate`: map PIN prefixes to postal
  circles/states.

## Pull request checklist

- [ ] Tests pass (`node --test` in the package you touched)
- [ ] New behaviour has a test
- [ ] README example added/updated with the exact output
- [ ] `src/index.d.ts` updated if the API changed
- [ ] No new dependencies

## Code style

Plain ESM JavaScript, JSDoc comments on exported functions, no build step.
Keep functions small and dependency-free. When in doubt, match the style of
the file you're editing.
