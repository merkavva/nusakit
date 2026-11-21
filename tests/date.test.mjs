import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDateId, formatRelativeId } from '../dist/esm/date.js';

test('formatDateId renders all 4 styles and handles WIB/WITA/WIT day rollovers', () => {
  // 2026-11-21 16:30 UTC ->
  // WIB  (UTC+7): 21 Nov 2026, 23:30 (Sabtu)
  // WITA (UTC+8): 22 Nov 2026, 00:30 (Minggu)
  // WIT  (UTC+9): 22 Nov 2026, 01:30 (Minggu)
  const utcIso = '2026-11-21T16:30:00Z';

  assert.equal(
    formatDateId(utcIso, { timezone: 'WIB', style: 'full', includeTime: true }),
    'Sabtu, 21 November 2026, 23:30 WIB',
  );
  assert.equal(
    formatDateId(utcIso, { timezone: 'WITA', style: 'full', includeTime: true }),
    'Minggu, 22 November 2026, 00:30 WITA',
  );
  assert.equal(
    formatDateId(utcIso, { timezone: 'WIT', style: 'long', includeTime: true }),
    '22 November 2026, 01:30 WIT',
  );
  assert.equal(
    formatDateId(utcIso, { timezone: 'WITA', style: 'medium' }),
    '22 Nov 2026',
  );
  assert.equal(
    formatDateId(utcIso, { timezone: 'WITA', style: 'short', includeTime: true }),
    '22/11/2026 00:30 WITA',
  );
  assert.equal(
    formatDateId(utcIso, { timezone: 'WIB', style: 'long', includeTimezone: true }),
    '21 November 2026 WIB',
  );

  assert.throws(() => formatDateId('not-a-date'), RangeError);
});

test('formatRelativeId formats past and future differences in Indonesian', () => {
  const base = new Date('2026-11-22T12:00:00Z');

  assert.equal(formatRelativeId('2026-11-22T11:59:58Z', base), 'baru saja');
  assert.equal(formatRelativeId('2026-11-22T11:59:30Z', base), '30 detik yang lalu');
  assert.equal(formatRelativeId('2026-11-22T11:55:00Z', base), '5 menit yang lalu');
  assert.equal(formatRelativeId('2026-11-22T09:00:00Z', base), '3 jam yang lalu');
  assert.equal(formatRelativeId('2026-11-21T12:00:00Z', base), 'kemarin');
  assert.equal(formatRelativeId('2026-11-17T12:00:00Z', base), '5 hari yang lalu');
  assert.equal(formatRelativeId('2026-09-20T12:00:00Z', base), '2 bulan yang lalu');
  assert.equal(formatRelativeId('2024-11-22T12:00:00Z', base), '2 tahun yang lalu');

  assert.equal(formatRelativeId('2026-11-22T12:05:00Z', base), 'dalam 5 menit');
  assert.equal(formatRelativeId('2026-11-23T12:00:00Z', base), 'besok');
  assert.equal(formatRelativeId('2026-11-25T12:00:00Z', base), 'dalam 3 hari');
});
