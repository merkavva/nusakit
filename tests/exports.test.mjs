import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import * as esmRoot from 'nusakit';
import * as esmPhone from 'nusakit/phone';
import * as esmRupiah from 'nusakit/rupiah';
import * as esmNpwp from 'nusakit/npwp';
import * as esmNik from 'nusakit/nik';
import * as esmDate from 'nusakit/date';
import * as esmBank from 'nusakit/bank';

const require = createRequire(import.meta.url);
const cjsRoot = require('nusakit');
const cjsPhone = require('nusakit/phone');
const cjsRupiah = require('nusakit/rupiah');
const cjsNpwp = require('nusakit/npwp');
const cjsNik = require('nusakit/nik');
const cjsDate = require('nusakit/date');
const cjsBank = require('nusakit/bank');

test('ESM and CJS package.json exports expose identical root and subpath APIs', () => {
  const esmRootKeys = Object.keys(esmRoot).sort();
  const cjsRootKeys = Object.keys(cjsRoot).sort();
  assert.deepEqual(esmRootKeys, cjsRootKeys);

  const allSubpathKeys = [
    ...Object.keys(esmPhone),
    ...Object.keys(esmRupiah),
    ...Object.keys(esmNpwp),
    ...Object.keys(esmNik),
    ...Object.keys(esmDate),
    ...Object.keys(esmBank),
  ].sort();
  assert.deepEqual(esmRootKeys, allSubpathKeys);

  assert.equal(esmRoot.normalizePhone('081234567890'), '+6281234567890');
  assert.equal(cjsRoot.normalizePhone('081234567890'), '+6281234567890');
  assert.equal(esmPhone.detectCarrier('081234567890'), 'Telkomsel');
  assert.equal(cjsPhone.detectCarrier('081234567890'), 'Telkomsel');

  assert.equal(esmRupiah.terbilang(1001), 'seribu satu');
  assert.equal(cjsRupiah.terbilang(1001), 'seribu satu');

  assert.equal(esmNpwp.formatNpwp('012345678901234'), '01.234.567.8-901.234');
  assert.equal(cjsNpwp.formatNpwp('012345678901234'), '01.234.567.8-901.234');
  assert.equal(esmRoot.toNitku('012345678901234'), '0012345678901234000000');
  assert.equal(cjsRoot.toNitku('012345678901234'), '0012345678901234000000');

  assert.equal(esmNik.isValidNik('3174011508950001'), true);
  assert.equal(cjsNik.isValidNik('3174011508950001'), true);

  assert.equal(
    esmDate.formatDateId('2026-11-22T00:00:00Z', { timezone: 'WIB', style: 'long' }),
    cjsDate.formatDateId('2026-11-22T00:00:00Z', { timezone: 'WIB', style: 'long' }),
  );

  assert.equal(esmBank.getBankByCode(14)?.name, 'BCA');
  assert.equal(cjsBank.getBankByCode('014')?.name, 'BCA');
  assert.equal(esmRoot.getBankByCode('451')?.name, 'BSI');
  assert.equal(cjsRoot.getBankByCode('451')?.name, 'BSI');
});
