/**
 * Supported Indonesian NPWP digit lengths.
 */
export type NpwpVersion = '15' | '16' | 'any';

/**
 * Formatting options for {@link formatNpwp}.
 */
export interface FormatNpwpOptions {
  /** Formatting style applied to 16-digit NPWP (default: `'spaced'`). */
  style?: 'spaced' | 'dotted';
}

const ALLOWED_NPWP_CHARS_REGEX = /^[\d.\s-]+$/;
const ALL_ZEROS_REGEX = /^0+$/;

/**
 * Strips valid NPWP separators (`.`, `-`, spaces) and returns the raw 15- or 16-digit string.
 * Returns `null` if unexpected characters appear, length is not 15 or 16, or all digits are zero.
 *
 * @example
 * cleanNpwp('01.234.567.8-901.234') // '012345678901234'
 * cleanNpwp('3174 0115 0895 0001') // '3174011508950001'
 */
export function cleanNpwp(input: string): string | null {
  if (typeof input !== 'string') {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed || !ALLOWED_NPWP_CHARS_REGEX.test(trimmed)) {
    return null;
  }

  const digits = trimmed.replace(/[.\s-]/g, '');
  if (digits.length !== 15 && digits.length !== 16) {
    return null;
  }

  if (ALL_ZEROS_REGEX.test(digits)) {
    return null;
  }

  return digits;
}

/**
 * Checks whether an NPWP string has a valid 15-digit or 16-digit structure
 * (with or without standard formatting separators).
 *
 * @example
 * isValidNpwp('01.234.567.8-901.234', '15') // true
 * isValidNpwp('000000000000000') // false
 */
export function isValidNpwp(input: string, version: NpwpVersion = 'any'): boolean {
  const digits = cleanNpwp(input);
  if (!digits) {
    return false;
  }

  if (version === '15') {
    return digits.length === 15;
  }
  if (version === '16') {
    return digits.length === 16;
  }
  return true;
}

/**
 * Formats a 15-digit NPWP as `XX.XXX.XXX.X-XXX.XXX` or a 16-digit NPWP
 * as `XXXX XXXX XXXX XXXX` (`'spaced'`) or `XXXX.XXXX.XXXX.XXXX` (`'dotted'`).
 * Returns `null` if the input is invalid.
 */
export function formatNpwp(
  input: string,
  options: FormatNpwpOptions = {},
): string | null {
  const digits = cleanNpwp(input);
  if (!digits) {
    return null;
  }

  if (digits.length === 15) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}.${digits.slice(8, 9)}-${digits.slice(9, 12)}.${digits.slice(12, 15)}`;
  }

  const sep = options.style === 'dotted' ? '.' : ' ';
  return `${digits.slice(0, 4)}${sep}${digits.slice(4, 8)}${sep}${digits.slice(8, 12)}${sep}${digits.slice(12, 16)}`;
}

/**
 * Converts a legacy 15-digit NPWP into its 16-digit format by prepending `'0'`.
 *
 * Note: Per DJP regulation (PMK 112/PMK.03/2022), prepending `'0'` applies to corporate
 * (Badan) and non-resident taxpayers; Indonesian individual (WNI) taxpayers use their
 * 16-digit NIK instead. Returns `null` if the input is not a valid 15-digit NPWP.
 */
export function convertNpwp15To16(input: string): string | null {
  const digits = cleanNpwp(input);
  if (!digits || digits.length !== 15) {
    return null;
  }

  return `0${digits}`;
}

/**
 * Masks the middle digits of a valid 15-digit or 16-digit NPWP for privacy-safe display.
 * Returns `null` if the input is invalid.
 *
 * @example
 * maskNpwp('012345678901234') // '01.***.***.*-***.234'
 * maskNpwp('3174011508950001') // '3174 **** **** 0001'
 */
export function maskNpwp(input: string, maskChar: string = '*'): string | null {
  const digits = cleanNpwp(input);
  if (!digits) {
    return null;
  }

  const ch = maskChar.charAt(0) || '*';

  if (digits.length === 15) {
    const m3 = ch.repeat(3);
    return `${digits.slice(0, 2)}.${m3}.${m3}.${ch}-${m3}.${digits.slice(12, 15)}`;
  }

  const m4 = ch.repeat(4);
  return `${digits.slice(0, 4)} ${m4} ${m4} ${digits.slice(12, 16)}`;
}
