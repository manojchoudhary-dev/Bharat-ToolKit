# india-holidays

Indian Central Government gazetted holidays as data, with Hindi names and
small helpers (`isHoliday`, `nextHoliday`, range queries). Zero
dependencies, ESM, TypeScript types included.

Part of [Bharat Toolkit](https://github.com/manojchoudhary-dev/Bharat-ToolKit).

## Install

```bash
npm install india-holidays
```

## Usage

```js
import {
  getHolidays,
  getHoliday,
  isHoliday,
  nextHoliday,
  holidaysInRange,
} from 'india-holidays';

getHolidays(2026).length;             // 17
getHolidays(2026)[0];
// { date: '2026-01-26', name: 'Republic Day', hindiName: 'गणतंत्र दिवस',
//   type: 'gazetted', national: true }

isHoliday('2026-08-15');              // true
isHoliday(new Date(2026, 0, 26));     // true (Date read in local time)

getHoliday('2026-11-08');
// { date: '2026-11-08', name: 'Diwali (Deepavali)', hindiName: 'दिवाली',
//   type: 'gazetted', national: false }
getHoliday('2026-11-09');             // null

nextHoliday('2026-08-16');
// { date: '2026-08-26', name: 'Id-e-Milad', hindiName: 'ईद-ए-मिलाद', ... }

holidaysInRange('2026-03-01', '2026-03-31').map((h) => h.name);
// ['Holi', 'Id-ul-Fitr', 'Ram Navami', 'Mahavir Jayanti']
```

## API

| Function | Description |
| --- | --- |
| `HOLIDAYS` | The full dataset array, in date order. |
| `getHolidays(year)` | All holidays in a year (`[]` if the year has no data). |
| `getHoliday(date)` | The holiday entry for a date, or `null`. Accepts `'YYYY-MM-DD'` or a `Date`. |
| `isHoliday(date)` | Boolean form of `getHoliday`. |
| `nextHoliday(from?)` | First holiday **strictly after** `from` (defaults to today), or `null` past the dataset. |
| `holidaysInRange(start, end)` | All holidays from `start` to `end`, inclusive. Throws `RangeError` if start is after end. |

Each entry is `{ date, name, hindiName, type: 'gazetted', national }`, where
`national` is `true` only for Republic Day, Independence Day and Mahatma
Gandhi Jayanti. Returned entries are copies — mutating them won't corrupt
the dataset.

Dates are compared as `YYYY-MM-DD` strings internally, and `Date` inputs
are read in **local time**, so `isHoliday(new Date())` behaves the way
users expect in their own timezone. Invalid date strings (including
impossible ones like `'2026-02-30'`) throw `TypeError`.

## Data notes — read this

- **Central list only.** These are the Central Government gazetted
  holidays from the Department of Personnel & Training (DoPT) 2026 list.
  State governments declare additional holidays (e.g. Pongal in Tamil
  Nadu, Gudi Padwa in Maharashtra) that are **not** in this dataset.
  Contributions adding state lists are welcome.
- **Moon-sighting dates may shift.** Id-ul-Fitr, Id-ul-Zuha, Muharram and
  Id-e-Milad depend on the sighting of the moon; the actual observance
  can move by a day from the gazetted date.
- **2027 coverage is partial by design.** Only fixed-date holidays
  (26 Jan, 15 Aug, 2 Oct, 25 Dec) are included for 2027. Festival dates
  will be added when the DoPT gazette for 2027 is published — this
  package never guesses festival dates.

## License

MIT © Manoj Choudhary
