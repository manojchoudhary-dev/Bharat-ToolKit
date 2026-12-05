import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidPAN,
  isValidGSTIN,
  validateGSTIN,
  computeGSTINCheckChar,
  getGSTINState,
  isValidIFSC,
  isValidPIN,
  isValidIndianMobile,
  normalizeIndianMobile,
  isValidAadhaar,
  isValidVPA,
} from '../src/index.js';

test('isValidPAN checks format and holder type', () => {
  assert.equal(isValidPAN('AAAPL1234C'), true); // P = Individual
  assert.equal(isValidPAN('AAACC1234C'), true); // C = Company
  assert.equal(isValidPAN('aaapl1234c'), true); // case-insensitive
  assert.equal(isValidPAN('ABCDE1234F'), false); // D is not a holder type
  assert.equal(isValidPAN('AAAP12345C'), false); // wrong shape
  assert.equal(isValidPAN('AAAPL123C'), false); // too short
  assert.equal(isValidPAN(''), false);
  assert.equal(isValidPAN(null), false);
  assert.equal(isValidPAN(1234567890), false);
});

test('computeGSTINCheckChar implements the mod-36 checksum', () => {
  // 27AAPFU0939F1ZV is a widely documented checksum-valid GSTIN.
  assert.equal(computeGSTINCheckChar('27AAPFU0939F1Z'), 'V');
  // For base 27ABCDE1234F1Z the correct check character is '0', not '5'.
  assert.equal(computeGSTINCheckChar('27ABCDE1234F1Z'), '0');
  assert.throws(() => computeGSTINCheckChar('SHORT'), TypeError);
});

test('isValidGSTIN verifies checksum, state code and embedded PAN', () => {
  assert.equal(isValidGSTIN('27AAPFU0939F1ZV'), true);
  assert.equal(isValidGSTIN('27aapfu0939f1zv'), true);
  assert.equal(isValidGSTIN('27AAPFU0939F1ZU'), false); // flipped check char
  assert.equal(isValidGSTIN('27ABCDE1234F1Z5'), false); // wrong checksum
  assert.equal(isValidGSTIN('27ABCDE1234F1Z0'), false); // checksum ok, but PAN holder 'D' invalid
  // State code 39 does not exist, even with a correct checksum:
  const badState = '39AAPFU0939F1Z' + computeGSTINCheckChar('39AAPFU0939F1Z');
  assert.equal(isValidGSTIN(badState), false);
  assert.equal(isValidGSTIN('27AAPFU0939F1Z'), false); // 14 chars
  assert.equal(isValidGSTIN(''), false);
  assert.equal(isValidGSTIN(undefined), false);
});

test('validateGSTIN explains failures', () => {
  assert.deepEqual(validateGSTIN('27AAPFU0939F1ZV'), { valid: true, reason: null });
  const bad = validateGSTIN('27AAPFU0939F1ZU');
  assert.equal(bad.valid, false);
  assert.match(bad.reason, /checksum/i);
  assert.match(validateGSTIN('27ABCDE1234F1Z0').reason, /PAN/);
});

test('getGSTINState reads the state code', () => {
  assert.equal(getGSTINState('27AAPFU0939F1ZV'), 'Maharashtra');
  assert.equal(getGSTINState('07AAAPL1234C1Z9'), 'Delhi');
  assert.equal(getGSTINState('08AAAPL1234C1Z9'), 'Rajasthan');
  assert.equal(getGSTINState('99AAAPL1234C1Z9'), null);
  assert.equal(getGSTINState('not-a-gstin'), null);
});

test('isValidIFSC checks bank code, zero and branch code', () => {
  assert.equal(isValidIFSC('HDFC0001234'), true);
  assert.equal(isValidIFSC('SBIN0123456'), true);
  assert.equal(isValidIFSC('hdfc0001234'), true);
  assert.equal(isValidIFSC('HDFC1001234'), false); // 5th char must be 0
  assert.equal(isValidIFSC('HDF0001234'), false); // bank code too short
  assert.equal(isValidIFSC('HDFC00012345'), false); // too long
  assert.equal(isValidIFSC(null), false);
});

test('isValidPIN checks 6 digits starting 1-9', () => {
  assert.equal(isValidPIN('110001'), true);
  assert.equal(isValidPIN('302001'), true);
  assert.equal(isValidPIN('011000'), false);
  assert.equal(isValidPIN('11001'), false);
  assert.equal(isValidPIN('1100A1'), false);
  assert.equal(isValidPIN(110001), false);
});

test('mobile validation accepts Indian prefixes', () => {
  assert.equal(isValidIndianMobile('9876543210'), true);
  assert.equal(isValidIndianMobile('+919876543210'), true);
  assert.equal(isValidIndianMobile('+91 98765 43210'), true);
  assert.equal(isValidIndianMobile('919876543210'), true);
  assert.equal(isValidIndianMobile('09876543210'), true);
  assert.equal(isValidIndianMobile('5876543210'), false); // starts with 5
  assert.equal(isValidIndianMobile('987654321'), false); // 9 digits
  assert.equal(isValidIndianMobile('+14155552671'), false); // not Indian
});

test('normalizeIndianMobile returns +91 form or null', () => {
  assert.equal(normalizeIndianMobile('098765 43210'), '+919876543210');
  assert.equal(normalizeIndianMobile('+91-98765-43210'), '+919876543210');
  assert.equal(normalizeIndianMobile('12345'), null);
  assert.equal(normalizeIndianMobile(null), null);
});

test('isValidAadhaar verifies Verhoeff checksum', () => {
  // 234567890124 carries a valid Verhoeff check digit (4).
  assert.equal(isValidAadhaar('234567890124'), true);
  assert.equal(isValidAadhaar('2345 6789 0124'), true);
  assert.equal(isValidAadhaar('234567890125'), false); // check digit flipped
  assert.equal(isValidAadhaar('234567890142'), false); // transposed digits caught
  assert.equal(isValidAadhaar('123456789012'), false); // starts with 1
  assert.equal(isValidAadhaar('23456789012'), false); // 11 digits
  assert.equal(isValidAadhaar('23456789012A'), false);
  assert.equal(isValidAadhaar(234567890124), false);
});

test('isValidVPA checks UPI address shape', () => {
  assert.equal(isValidVPA('manoj@okhdfc'), true);
  assert.equal(isValidVPA('9876543210@paytm'), true);
  assert.equal(isValidVPA('first.last@ybl'), true);
  assert.equal(isValidVPA('manoj@'), false);
  assert.equal(isValidVPA('@okhdfc'), false);
  assert.equal(isValidVPA('ma noj@okhdfc'), false);
  assert.equal(isValidVPA('manoj@ok hdfc'), false);
  assert.equal(isValidVPA('manoj.okhdfc'), false); // no @
  assert.equal(isValidVPA('.manoj@okhdfc'), false); // starts with dot
  assert.equal(isValidVPA(''), false);
});
