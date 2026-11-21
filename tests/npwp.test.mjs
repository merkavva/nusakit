import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanNpwp,
  isValidNpwp,
  formatNpwp,
  convertNpwp15To16,
  maskNpwp,
} from '../dist/esm/npwp.js';

test('cleans and validates 15-digit and 16-digit NPWP', () => {
  assert.equal(cleanNpwp('01.234.567.8-901.234'), '012345678901234');
  assert.equal(cleanNpwp('3174 0115 0895 0001'), '3174011508950001');
  assert.equal(cleanNpwp('3174.0115.0895.0001'), '3174011508950001');

  assert.equal(isValidNpwp('01.234.567.8-901.234'), true);
  assert.equal(isValidNpwp('01.234.567.8-901.234', '15'), true);
  assert.equal(isValidNpwp('01.234.567.8-901.234', '16'), false);

  assert.equal(isValidNpwp('3174011508950001'), true);
  assert.equal(isValidNpwp('3174011508950001', '16'), true);
  assert.equal(isValidNpwp('3174011508950001', '15'), false);

  // Rejects all-zeros, wrong length, and unexpected characters
  assert.equal(isValidNpwp('00.000.000.0-000.000'), false);
  assert.equal(isValidNpwp('0000000000000000'), false);
  assert.equal(isValidNpwp('12345678901234'), false);
  assert.equal(isValidNpwp('12345678901234567'), false);
  assert.equal(isValidNpwp('01.234.567.8-901.23A'), false);
});

test('formats, converts 15-to-16, and masks NPWP', () => {
  assert.equal(formatNpwp('012345678901234'), '01.234.567.8-901.234');
  assert.equal(formatNpwp('3174011508950001'), '3174 0115 0895 0001');
  assert.equal(
    formatNpwp('3174011508950001', { style: 'dotted' }),
    '3174.0115.0895.0001',
  );
  assert.equal(formatNpwp('invalid'), null);

  assert.equal(convertNpwp15To16('01.234.567.8-901.234'), '0012345678901234');
  assert.equal(convertNpwp15To16('3174011508950001'), null);
  assert.equal(convertNpwp15To16('bad'), null);

  assert.equal(maskNpwp('012345678901234'), '01.***.***.*-***.234');
  assert.equal(maskNpwp('3174011508950001'), '3174 **** **** 0001');
  assert.equal(maskNpwp('3174011508950001', '#'), '3174 #### #### 0001');
  assert.equal(maskNpwp('000000000000000'), null);
});
