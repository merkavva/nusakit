/**
 * Standard Indonesian time zones.
 */
export type IndonesiaTimezone = 'WIB' | 'WITA' | 'WIT';

/**
 * Indonesian date presentation styles for {@link formatDateId}.
 */
export type DateStyleId = 'full' | 'long' | 'medium' | 'short';

/**
 * Formatting options for {@link formatDateId}.
 */
export interface FormatDateIdOptions {
  /** Target Indonesian time zone (default: `'WIB'`). */
  timezone?: IndonesiaTimezone;
  /** Date format verbosity (default: `'long'`). */
  style?: DateStyleId;
  /** Appends `HH:mm` time when `true` (default: `false`). */
  includeTime?: boolean;
  /** Appends timezone abbreviation (`WIB`/`WITA`/`WIT`) when `true` (default: matches `includeTime`). */
  includeTimezone?: boolean;
}

/**
 * Metadata for Indonesia's three time zones (UTC+7, UTC+8, UTC+9).
 */
export const INDONESIA_TIMEZONES: Readonly<
  Record<IndonesiaTimezone, { offsetHours: number; iana: string; label: string }>
> = {
  WIB: { offsetHours: 7, iana: 'Asia/Jakarta', label: 'Waktu Indonesia Barat' },
  WITA: { offsetHours: 8, iana: 'Asia/Makassar', label: 'Waktu Indonesia Tengah' },
  WIT: { offsetHours: 9, iana: 'Asia/Jayapura', label: 'Waktu Indonesia Timur' },
};

/**
 * Full Indonesian month names indexed 0–11.
 */
export const MONTH_NAMES_ID: readonly string[] = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/**
 * Three-letter Indonesian month abbreviations indexed 0–11.
 */
export const MONTH_SHORT_ID: readonly string[] = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/**
 * Indonesian weekday names indexed 0–6 (`Sunday` = `'Minggu'`).
 */
export const DAY_NAMES_ID: readonly string[] = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

function toValidDate(input: Date | number | string): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date input.');
  }
  return date;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Deterministically formats a date in Indonesian across `WIB` (UTC+7), `WITA` (UTC+8),
 * or `WIT` (UTC+9) without relying on system ICU/locale configuration.
 *
 * @throws {RangeError} When `input` cannot be parsed as a valid date.
 *
 * @example
 * formatDateId('2026-11-21T18:30:00Z', { timezone: 'WIB', style: 'full', includeTime: true })
 * // 'Minggu, 22 November 2026, 01:30 WIB'
 */
export function formatDateId(
  input: Date | number | string,
  options: FormatDateIdOptions = {},
): string {
  const {
    timezone = 'WIB',
    style = 'long',
    includeTime = false,
    includeTimezone = includeTime,
  } = options;

  const date = toValidDate(input);
  const tz = INDONESIA_TIMEZONES[timezone];
  const shifted = new Date(date.getTime() + tz.offsetHours * 3_600_000);

  const year = shifted.getUTCFullYear();
  const monthIdx = shifted.getUTCMonth();
  const day = shifted.getUTCDate();
  const dayOfWeek = shifted.getUTCDay();
  const hours = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();

  const monthName = MONTH_NAMES_ID[monthIdx] ?? '';
  const monthShort = MONTH_SHORT_ID[monthIdx] ?? '';
  const dayName = DAY_NAMES_ID[dayOfWeek] ?? '';

  let datePart: string;
  switch (style) {
    case 'full':
      datePart = `${dayName}, ${day} ${monthName} ${year}`;
      break;
    case 'long':
      datePart = `${day} ${monthName} ${year}`;
      break;
    case 'medium':
      datePart = `${day} ${monthShort} ${year}`;
      break;
    case 'short':
      datePart = `${pad2(day)}/${pad2(monthIdx + 1)}/${year}`;
      break;
  }

  const timePart = includeTime ? `${pad2(hours)}:${pad2(minutes)}` : '';
  const tzPart = includeTimezone ? timezone : '';

  if (includeTime && includeTimezone) {
    const sep = style === 'short' ? ' ' : ', ';
    return `${datePart}${sep}${timePart} ${tzPart}`;
  }
  if (includeTime) {
    const sep = style === 'short' ? ' ' : ', ';
    return `${datePart}${sep}${timePart}`;
  }
  if (includeTimezone) {
    return `${datePart} ${tzPart}`;
  }
  return datePart;
}

/**
 * Formats a relative time difference in natural Indonesian (e.g. `'baru saja'`,
 * `'5 menit yang lalu'`, `'kemarin'`, `'besok'`, `'dalam 3 hari'`).
 *
 * @throws {RangeError} When `input` or `baseDate` is an invalid date.
 */
export function formatRelativeId(
  input: Date | number | string,
  baseDate: Date | number | string = new Date(),
): string {
  const target = toValidDate(input);
  const base = toValidDate(baseDate);

  const diffMs = target.getTime() - base.getTime();
  const isFuture = diffMs > 0;
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);

  if (absSeconds < 5) {
    return 'baru saja';
  }

  const formatUnit = (value: number, unit: string): string =>
    isFuture ? `dalam ${value} ${unit}` : `${value} ${unit} yang lalu`;

  if (absSeconds < 60) {
    return formatUnit(absSeconds, 'detik');
  }

  const absMinutes = Math.floor(absSeconds / 60);
  if (absMinutes < 60) {
    return formatUnit(absMinutes, 'menit');
  }

  const absHours = Math.floor(absMinutes / 60);
  if (absHours < 24) {
    return formatUnit(absHours, 'jam');
  }

  const absDays = Math.floor(absHours / 24);
  if (absDays === 1) {
    return isFuture ? 'besok' : 'kemarin';
  }
  if (absDays < 30) {
    return formatUnit(absDays, 'hari');
  }

  const absMonths = Math.floor(absDays / 30);
  if (absMonths < 12) {
    return formatUnit(absMonths, 'bulan');
  }

  const absYears = Math.floor(absDays / 365);
  return formatUnit(Math.max(1, absYears), 'tahun');
}
