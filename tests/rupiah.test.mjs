import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRupiah, parseRupiah, terbilang } from '../dist/esm/rupiah.js';

test('formatRupiah formats integers, decimals, bigints, and negative styles', () => {
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(1500000), 'Rp 1.500.000');
  assert.equal(formatRupiah(1500000, { spaceAfterSymbol: false }), 'Rp1.500.000');
  assert.equal(formatRupiah(1500000, { symbol: '' }), '1.500.000');
  assert.equal(formatRupiah(1500000.5, { decimals: 2 }), 'Rp 1.500.000,50');
  assert.equal(formatRupiah('1999.999', { decimals: 2 }), 'Rp 2.000,00');
  assert.equal(formatRupiah(9007199254740993n), 'Rp 9.007.199.254.740.993');

  assert.equal(formatRupiah(-50000), '-Rp 50.000');
  assert.equal(
    formatRupiah(-50000, { negativeFormat: 'minus-after-symbol' }),
    'Rp -50.000',
  );
  assert.equal(
    formatRupiah(-50000, { negativeFormat: 'parentheses' }),
    '(Rp 50.000)',
  );
  assert.equal(formatRupiah(-0.001, { decimals: 0 }), 'Rp 0');

  assert.throws(() => formatRupiah(Number.NaN), RangeError);
  assert.throws(() => formatRupiah(Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => formatRupiah('abc'), RangeError);
});

test('parseRupiah parses valid strings and returns null on malformed inputs', () => {
  assert.equal(parseRupiah('Rp 1.500.000'), 1500000);
  assert.equal(parseRupiah('Rp1.500.000,50'), 1500000.5);
  assert.equal(parseRupiah('-Rp 50.000'), -50000);
  assert.equal(parseRupiah('Rp -50.000'), -50000);
  assert.equal(parseRupiah('(Rp 50.000,25)'), -50000.25);
  assert.equal(parseRupiah('IDR 250.000'), 250000);
  assert.equal(parseRupiah('1.250.000'), 1250000);
  assert.equal(parseRupiah('Rp 0'), 0);

  assert.equal(parseRupiah(''), null);
  assert.equal(parseRupiah('Rp abc'), null);
  assert.equal(parseRupiah('1.50'), null);
  assert.equal(parseRupiah('Rp 1.23.456'), null);
  assert.equal(parseRupiah('-(Rp 50.000)'), null);
});

test('terbilang follows official Indonesian KBBI spelling and scale rules', () => {
  assert.equal(terbilang(0), 'nol');
  assert.equal(terbilang(11), 'sebelas');
  assert.equal(terbilang(19), 'sembilan belas');
  assert.equal(terbilang(100), 'seratus');
  assert.equal(terbilang(1000), 'seribu');
  assert.equal(terbilang(1001), 'seribu satu');
  assert.equal(terbilang(101000), 'seratus satu ribu');
  assert.equal(terbilang(1001000), 'satu juta seribu');
  assert.equal(terbilang(1000000), 'satu juta');
  assert.equal(terbilang(1000000000), 'satu miliar');
  assert.equal(terbilang(1000000000000), 'satu triliun');
  assert.equal(terbilang(1000000000000000n), 'satu kuadriliun');
  assert.equal(terbilang(-42), 'minus empat puluh dua');
});

test('terbilang handles decimals, currency sen, and casing modes', () => {
  assert.equal(terbilang(12.05), 'dua belas koma nol lima');
  assert.equal(terbilang('12.50'), 'dua belas koma lima');
  assert.equal(terbilang('12.00'), 'dua belas');

  assert.equal(terbilang(0, { currency: true }), 'nol rupiah');
  assert.equal(
    terbilang(1500.5, { currency: true }),
    'seribu lima ratus rupiah lima puluh sen',
  );
  assert.equal(
    terbilang(1500.05, { currency: true }),
    'seribu lima ratus rupiah lima sen',
  );
  assert.equal(
    terbilang(250000, { currency: true, casing: 'title' }),
    'Dua Ratus Lima Puluh Ribu Rupiah',
  );
  assert.equal(
    terbilang(250000, { currency: true, casing: 'sentence' }),
    'Dua ratus lima puluh ribu rupiah',
  );
  assert.equal(
    terbilang(250000, { currency: true, casing: 'upper' }),
    'DUA RATUS LIMA PULUH RIBU RUPIAH',
  );
});
