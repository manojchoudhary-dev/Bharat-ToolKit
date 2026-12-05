import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  HOLIDAYS,
  getHolidays,
  getHoliday,
  isHoliday,
  nextHoliday,
  holidaysInRange,
} from '../src/index.js';

test('dataset has 17 gazetted holidays for 2026 and 4 fixed for 2027', () => {
  assert.equal(getHolidays(2026).length, 17);
  assert.equal(getHolidays(2027).length, 4);
  assert.deepEqual(getHolidays(2030), []);
  assert.equal(HOLIDAYS.length, 21);
  // Dataset stays sorted by date:
  const dates = HOLIDAYS.map((h) => h.date);
  assert.deepEqual(dates, [...dates].sort());
});

test('getHolidays entries carry name, Hindi name and flags', () => {
  const diwali = getHolidays(2026).find((h) => h.date === '2026-11-08');
  assert.deepEqual(diwali, {
    date: '2026-11-08',
    name: 'Diwali (Deepavali)',
    hindiName: 'दिवाली',
    type: 'gazetted',
    national: false,
  });
  const nationals = getHolidays(2026).filter((h) => h.national).map((h) => h.name);
  assert.deepEqual(nationals, ['Republic Day', 'Independence Day', 'Mahatma Gandhi Jayanti']);
  assert.throws(() => getHolidays('2026'), TypeError);
});

test('isHoliday and getHoliday accept strings and Dates', () => {
  assert.equal(isHoliday('2026-08-15'), true);
  assert.equal(isHoliday('2026-08-16'), false);
  assert.equal(isHoliday(new Date(2026, 0, 26)), true); // Republic Day, local time
  assert.equal(getHoliday('2026-10-02').name, 'Mahatma Gandhi Jayanti');
  assert.equal(getHoliday('2026-10-02').hindiName, 'गांधी जयंती');
  assert.equal(getHoliday('2026-10-03'), null);
});

test('invalid dates throw TypeError', () => {
  assert.throws(() => isHoliday('15-08-2026'), TypeError);
  assert.throws(() => isHoliday('2026-02-30'), TypeError); // not a real date
  assert.throws(() => isHoliday(20260815), TypeError);
  assert.throws(() => getHoliday(new Date('nonsense')), TypeError);
});

test('nextHoliday finds the next holiday strictly after a date', () => {
  assert.equal(nextHoliday('2026-08-16').date, '2026-08-26');
  assert.equal(nextHoliday('2026-08-15').date, '2026-08-26'); // strictly after
  assert.equal(nextHoliday('2026-12-25').date, '2027-01-26'); // crosses the year
  assert.equal(nextHoliday('2027-12-25'), null); // dataset exhausted
  assert.equal(nextHoliday(new Date(2026, 2, 1)).name, 'Holi');
});

test('holidaysInRange is inclusive on both ends', () => {
  const march = holidaysInRange('2026-03-01', '2026-03-31');
  assert.deepEqual(
    march.map((h) => h.date),
    ['2026-03-04', '2026-03-21', '2026-03-26', '2026-03-31']
  );
  assert.equal(holidaysInRange('2026-11-08', '2026-11-08').length, 1);
  assert.deepEqual(holidaysInRange('2026-02-01', '2026-02-28'), []);
  assert.throws(() => holidaysInRange('2026-03-31', '2026-03-01'), RangeError);
});

test('returned holidays are copies, not references into the dataset', () => {
  const entry = getHoliday('2026-01-26');
  entry.name = 'Mutated';
  assert.equal(getHoliday('2026-01-26').name, 'Republic Day');
});
