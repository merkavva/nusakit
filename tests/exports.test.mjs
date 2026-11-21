import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import * as esmRoot from '../dist/esm/index.js';
import * as esmPhone from '../dist/esm/phone.js';
import * as esmRupiah from '../dist/esm/rupiah.js';
import * as esmNpwp from '../dist/esm/npwp.js';
import * as esmNik from '../dist/esm/nik.js';
import * as esmDate from '../dist/esm/date.js';

const require = createRequire(import.meta.url);
const cjsRoot = require('../dist/cjs/index.js');
const cjsPhone = require('../dist/cjs/phone.js');
const cjsRupiah = require('../dist/cjs/rupiah.js');
const cjsNpwp = require('../dist/cjs/npwp.js');
const cjsNik = require('../dist/cjs/nik.js');
const cjsDate = require('../dist/cjs/date.js');

test('ESM and CJS root and subpath exports expose identical behavior', () => {
  assert.equal(esmRoot.normalizePhone('081234567890'), '+6281234567890');
  assert.equal(cjsRoot.normalizePhone('081234567890'), '+6281234567890');
  assert.equal(esmPhone.detectCarrier('081234567890'), 'Telkomsel');
  assert.equal(cjsPhone.detectCarrier('081234567890'), 'Telkomsel');

  assert.equal(esmRupiah.terbilang(1001), 'seribu satu');
  assert.equal(cjsRupiah.terbilang(1001), 'seribu satu');

  assert.equal(esmNpwp.formatNpwp('012345678901234'), '01.234.567.8-901.234');
  assert.equal(cjsNpwp.formatNpwp('012345678901234'), '01.234.567.8-901.234');

  assert.equal(esmNik.isValidNik('3174011508950001'), true);
  assert.equal(cjsNik.isValidNik('3174011508950001'), true);

  assert.equal(
    esmDate.formatDateId('2026-11-22T00:00:00Z', { timezone: 'WIB', style: 'long' }),
    cjsDate.formatDateId('2026-11-22T00:00:00Z', { timezone: 'WIB', style: 'long' }),
  );
});
