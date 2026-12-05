import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildUpiUri, parseUpiUri, isValidVPA } from '../src/index.js';

test('buildUpiUri builds a basic payment URI', () => {
  assert.equal(
    buildUpiUri({ vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49 }),
    'upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&am=49&cu=INR'
  );
});

test('buildUpiUri follows NPCI parameter order with all fields', () => {
  const uri = buildUpiUri({
    vpa: 'shop@okaxis',
    name: 'Shop',
    merchantCode: '5411',
    txnId: 'TXN123',
    txnRef: 'ORDER-9',
    note: 'Groceries',
    amount: 250.5,
    minAmount: 100,
    url: 'https://example.com/order/9',
  });
  assert.equal(
    uri,
    'upi://pay?pa=shop%40okaxis&pn=Shop&mc=5411&tid=TXN123&tr=ORDER-9&tn=Groceries&am=250.50&mam=100&cu=INR&url=https%3A%2F%2Fexample.com%2Forder%2F9'
  );
});

test('buildUpiUri omits amount for static QRs and encodes special chars', () => {
  assert.equal(
    buildUpiUri({ vpa: 'donate@ybl', name: 'Trust & Care', note: 'Fees #2' }),
    'upi://pay?pa=donate%40ybl&pn=Trust%20%26%20Care&tn=Fees%20%232&cu=INR'
  );
});

test('buildUpiUri validates inputs', () => {
  assert.throws(() => buildUpiUri({ vpa: 'not-a-vpa', name: 'X' }), TypeError);
  assert.throws(() => buildUpiUri({ vpa: 'a@okhdfc', name: 'X' }), TypeError); // local part too short
  assert.throws(() => buildUpiUri({ vpa: 'chai@okhdfc', name: '' }), TypeError);
  assert.throws(() => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', amount: 0 }), TypeError);
  assert.throws(() => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', amount: -5 }), TypeError);
  assert.throws(() => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', amount: 10.999 }), TypeError);
  assert.throws(() => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', amount: '49' }), TypeError);
  assert.throws(
    () => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', amount: 50, minAmount: 100 }),
    TypeError
  );
  assert.throws(
    () => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', txnRef: 'x'.repeat(36) }),
    TypeError
  );
  assert.throws(
    () => buildUpiUri({ vpa: 'chai@okhdfc', name: 'X', url: 'ftp://example.com' }),
    TypeError
  );
  assert.throws(() => buildUpiUri({}), TypeError);
});

test('parseUpiUri round-trips buildUpiUri output', () => {
  const uri = buildUpiUri({
    vpa: 'chai@okhdfc',
    name: 'Chai Point',
    amount: 49.5,
    note: 'Masala chai',
    txnRef: 'ORDER-9',
  });
  assert.deepEqual(parseUpiUri(uri), {
    vpa: 'chai@okhdfc',
    name: 'Chai Point',
    amount: 49.5,
    minAmount: null,
    note: 'Masala chai',
    txnRef: 'ORDER-9',
    txnId: null,
    merchantCode: null,
    currency: 'INR',
    url: null,
  });
});

test('parseUpiUri handles minimal and foreign URIs', () => {
  const parsed = parseUpiUri('upi://pay?pa=donate@ybl');
  assert.equal(parsed.vpa, 'donate@ybl');
  assert.equal(parsed.amount, null);
  assert.equal(parsed.currency, 'INR');

  assert.throws(() => parseUpiUri('https://example.com/pay?pa=chai@okhdfc'), TypeError);
  assert.throws(() => parseUpiUri('upi://pay?pn=NoVpa'), TypeError);
  assert.throws(() => parseUpiUri('upi://pay?pa=chai@okhdfc&am=abc'), TypeError);
  assert.throws(() => parseUpiUri('not a uri'), TypeError);
  assert.throws(() => parseUpiUri(42), TypeError);
});

test('isValidVPA matches the shared VPA rules', () => {
  assert.equal(isValidVPA('manoj@okhdfc'), true);
  assert.equal(isValidVPA('9876543210@paytm'), true);
  assert.equal(isValidVPA('manoj@'), false);
  assert.equal(isValidVPA('manoj.okhdfc'), false);
  assert.equal(isValidVPA(null), false);
});
