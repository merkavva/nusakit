import test from 'node:test';
import assert from 'node:assert/strict';
import { PROVINCE_CODES, parseNik, isValidNik, maskNik } from '../dist/esm/nik.js';

test('contains all 38 Indonesian provinces including Papua splits 91-96', () => {
  assert.equal(Object.keys(PROVINCE_CODES).length, 38);
  assert.equal(PROVINCE_CODES['91'], 'Papua');
  assert.equal(PROVINCE_CODES['92'], 'Papua Barat');
  assert.equal(PROVINCE_CODES['93'], 'Papua Selatan');
  assert.equal(PROVINCE_CODES['94'], 'Papua Tengah');
  assert.equal(PROVINCE_CODES['95'], 'Papua Pegunungan');
  assert.equal(PROVINCE_CODES['96'], 'Papua Barat Daya');
});

test('parses male and female NIK correctly', () => {
  const male = parseNik('3174011508950001', { referenceYear: 2026 });
  assert.deepEqual(male, {
    nik: '3174011508950001',
    provinceCode: '31',
    provinceName: 'DKI Jakarta',
    regencyCode: '74',
    districtCode: '01',
    regionCode: '317401',
    gender: 'male',
    birthDate: {
      day: 15,
      month: 8,
      year: 1995,
      iso: '1995-08-15',
    },
    sequence: '0001',
  });

  // Female: day 15 + 40 = 55; Papua Barat Daya (96)
  const female = parseNik('9671015508020003', { referenceYear: 2026 });
  assert.equal(female?.provinceName, 'Papua Barat Daya');
  assert.equal(female?.gender, 'female');
  assert.equal(female?.birthDate.iso, '2002-08-15');
});

test('validates leap years, calendar dates, and rejects invalid segments', () => {
  // Leap year 2000 & 2004 valid
  assert.equal(isValidNik('3201012902000001', { referenceYear: 2026 }), true);
  assert.equal(isValidNik('3201016902040001', { referenceYear: 2026 }), true); // female Feb 29, 2004

  // Non-leap years (2001, 1999) invalid for Feb 29
  assert.equal(isValidNik('3201012902010001', { referenceYear: 2026 }), false);
  assert.equal(isValidNik('3201012902990001', { referenceYear: 2026 }), false);

  // Impossible calendar dates
  assert.equal(isValidNik('3174013104950001', { referenceYear: 2026 }), false); // Apr 31
  assert.equal(isValidNik('3174013002950001', { referenceYear: 2026 }), false); // Feb 30
  assert.equal(isValidNik('3174010008950001', { referenceYear: 2026 }), false); // day 00
  assert.equal(isValidNik('3174014008950001', { referenceYear: 2026 }), false); // day 40
  assert.equal(isValidNik('3174017208950001', { referenceYear: 2026 }), false); // day 72
  assert.equal(isValidNik('3174011513950001', { referenceYear: 2026 }), false); // month 13

  // Invalid province and zero segments
  assert.equal(isValidNik('9974011508950001', { referenceYear: 2026 }), false);
  assert.equal(isValidNik('3100011508950001', { referenceYear: 2026 }), false);
  assert.equal(isValidNik('3174001508950001', { referenceYear: 2026 }), false);
  assert.equal(isValidNik('3174011508950000', { referenceYear: 2026 }), false);
  assert.equal(isValidNik('317401150895000'), false);
});

test('maskNik masks middle 8 digits safely', () => {
  assert.equal(maskNik('3174011508950001'), '3174********0001');
  assert.equal(maskNik('9974011508950001'), null);
});
