import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INDONESIAN_BANKS,
  formatBankCode,
  getBankByCode,
  isValidBankCode,
  searchBanks,
} from '../dist/esm/bank.js';

test('normalizes and looks up Indonesian bank clearing codes', () => {
  assert.ok(INDONESIAN_BANKS.length >= 35);

  assert.equal(formatBankCode('014'), '014');
  assert.equal(formatBankCode(14), '014');
  assert.equal(formatBankCode(2), '002');
  assert.equal(formatBankCode('000'), null);
  assert.equal(formatBankCode('1234'), null);
  assert.equal(formatBankCode('bca'), null);
  assert.equal(formatBankCode(['014']), null);
  assert.equal(formatBankCode(Object.create(null)), null);
  assert.equal(isValidBankCode(['014']), false);
  assert.equal(isValidBankCode(Object.create(null)), false);

  const bca = getBankByCode(14);
  assert.ok(bca);
  assert.equal(bca.code, '014');
  assert.equal(bca.name, 'BCA');
  assert.equal(bca.category, 'private');

  assert.equal(isValidBankCode('451'), true); // BSI
  assert.equal(isValidBankCode('542'), true); // Bank Jago
  assert.equal(isValidBankCode('999'), false);
});

test('searches banks by alias, name, code, and category', () => {
  const blu = searchBanks('blu');
  assert.equal(blu.length, 1);
  assert.equal(blu[0].code, '501');

  const jenius = searchBanks('jenius');
  assert.equal(jenius.length, 1);
  assert.equal(jenius[0].code, '213');

  const shariaBanks = searchBanks('', { category: 'sharia' });
  assert.ok(shariaBanks.length >= 5);
  assert.ok(shariaBanks.every((b) => b.category === 'sharia'));

  const digitalJago = searchBanks('jago', { category: 'digital' });
  assert.equal(digitalJago.length, 1);
  assert.equal(digitalJago[0].code, '542');
});
