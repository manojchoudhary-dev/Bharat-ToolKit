import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatIndianNumber,
  formatINR,
  parseIndianNumber,
  amountToWords,
  compactIndian,
} from '../src/index.js';

test('formatIndianNumber groups digits the Indian way', () => {
  assert.equal(formatIndianNumber(1234567), '12,34,567');
  assert.equal(formatIndianNumber(100000), '1,00,000');
  assert.equal(formatIndianNumber(10000000), '1,00,00,000');
  assert.equal(formatIndianNumber(999), '999');
  assert.equal(formatIndianNumber(1000), '1,000');
  assert.equal(formatIndianNumber(0), '0');
  assert.equal(formatIndianNumber(-987654321), '-98,76,54,321');
});

test('formatIndianNumber handles decimals', () => {
  assert.equal(formatIndianNumber(1234.5), '1,234.5');
  assert.equal(formatIndianNumber(1234567.891, { decimals: 2 }), '12,34,567.89');
  assert.equal(formatIndianNumber(1234567.891, { decimals: 0 }), '12,34,568');
  assert.equal(formatIndianNumber(5, { decimals: 2 }), '5.00');
});

test('formatIndianNumber rejects bad input', () => {
  assert.throws(() => formatIndianNumber('1234'), TypeError);
  assert.throws(() => formatIndianNumber(NaN), TypeError);
  assert.throws(() => formatIndianNumber(Infinity), TypeError);
  assert.throws(() => formatIndianNumber(1, { decimals: -1 }), RangeError);
});

test('formatINR formats rupees with symbol by default', () => {
  assert.equal(formatINR(1234567.5), '₹12,34,567.50');
  assert.equal(formatINR(0), '₹0.00');
  assert.equal(formatINR(-500), '-₹500.00');
  assert.equal(formatINR(1000, { symbol: false, decimals: 0 }), '1,000');
  assert.equal(formatINR(49.5, { decimals: 2 }), '₹49.50');
});

test('parseIndianNumber parses formatted strings back', () => {
  assert.equal(parseIndianNumber('₹12,34,567.50'), 1234567.5);
  assert.equal(parseIndianNumber('1,00,000'), 100000);
  assert.equal(parseIndianNumber('  ₹ 2,500 '), 2500);
  assert.equal(parseIndianNumber('-1,234'), -1234);
  assert.ok(Number.isNaN(parseIndianNumber('abc')));
  assert.ok(Number.isNaN(parseIndianNumber('')));
  assert.throws(() => parseIndianNumber(42), TypeError);
});

test('amountToWords speaks English in the Indian system', () => {
  assert.equal(amountToWords(0), 'Zero');
  assert.equal(amountToWords(1), 'One');
  assert.equal(amountToWords(19), 'Nineteen');
  assert.equal(amountToWords(99), 'Ninety Nine');
  assert.equal(amountToWords(100), 'One Hundred');
  assert.equal(amountToWords(1000), 'One Thousand');
  assert.equal(amountToWords(123456), 'One Lakh Twenty Three Thousand Four Hundred Fifty Six');
  assert.equal(amountToWords(10000000), 'One Crore');
  assert.equal(
    amountToWords(9999999999),
    'Nine Hundred Ninety Nine Crore Ninety Nine Lakh Ninety Nine Thousand Nine Hundred Ninety Nine'
  );
});

test('amountToWords handles paise, negatives and range', () => {
  assert.equal(amountToWords(1234.56), 'One Thousand Two Hundred Thirty Four and Fifty Six Paise');
  assert.equal(amountToWords(0.5), 'Fifty Paise');
  assert.equal(amountToWords(1.01), 'One and One Paisa');
  assert.equal(amountToWords(-500), 'Minus Five Hundred');
  assert.throws(() => amountToWords(10000000000), RangeError);
  assert.throws(() => amountToWords('100'), TypeError);
  assert.throws(() => amountToWords(100, 'fr'), RangeError);
});

test('amountToWords speaks Hindi', () => {
  assert.equal(amountToWords(0, 'hi'), 'शून्य');
  assert.equal(amountToWords(56, 'hi'), 'छप्पन');
  assert.equal(amountToWords(99, 'hi'), 'निन्यानवे');
  assert.equal(amountToWords(100, 'hi'), 'एक सौ');
  assert.equal(amountToWords(999, 'hi'), 'नौ सौ निन्यानवे');
  assert.equal(amountToWords(123456, 'hi'), 'एक लाख तेईस हज़ार चार सौ छप्पन');
  assert.equal(amountToWords(10000000, 'hi'), 'एक करोड़');
  assert.equal(amountToWords(21000, 'hi'), 'इक्कीस हज़ार');
  assert.equal(amountToWords(10.5, 'hi'), 'दस और पचास पैसे');
});

test('compactIndian compacts to Thousand/Lakh/Crore', () => {
  assert.equal(compactIndian(0), '0');
  assert.equal(compactIndian(999), '999');
  assert.equal(compactIndian(5600), '5.6 Thousand');
  assert.equal(compactIndian(100000), '1 Lakh');
  assert.equal(compactIndian(120000), '1.2 Lakh');
  assert.equal(compactIndian(34000000), '3.4 Crore');
  assert.equal(compactIndian(-250000), '-2.5 Lakh');
  assert.throws(() => compactIndian('1 lakh'), TypeError);
});
