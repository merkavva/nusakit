/**
 * Supported Indonesian NPWP digit lengths.
 */
export type NpwpVersion = '15' | '16' | 'any';

/**
 * Taxpayer category inferred from a 16-digit NPWP structure under PMK 112/PMK.03/2022.
 */
export type Npwp16TaxpayerCategory = 'corporate-or-nonresident' | 'individual-wni';

/**
 * Formatting options for {@link formatNpwp}.
 */
export interface FormatNpwpOptions {
  /** Formatting style applied to 16-digit NPWP (default: `'spaced'`). */
  style?: 'spaced' | 'dotted';
}

/**
 * Formatting options for 22-digit Coretax NITKU ({@link formatNitku}).
 */
export interface FormatNitkuOptions {
  /** Formatting style applied to 22-digit NITKU (default: `'spaced'`). */
  style?: 'spaced' | 'dotted';
}

/**
 * Structured metadata parsed from a 22-digit DJP Coretax NITKU
 * (*Nomor Identitas Tempat Kegiatan Usaha*).
 */
export interface ParsedNitku {
  /** Raw 22-digit NITKU string. */
  nitku: string;
  /** Underlying 16-digit taxpayer NPWP prefix. */
  npwp16: string;
  /** 6-digit place-of-business sequence (`'000000'` for headquarters / *Kantor Pusat*). */
  branchSequence: string;
  /** `true` when `branchSequence === '000000'` (*Kantor Pusat*). */
  isHeadquarters: boolean;
  /** Taxpayer category inferred from leading `'0'` prefix rules (PMK 112/PMK.03/2022). */
  taxpayerCategory: Npwp16TaxpayerCategory;
}

const ALLOWED_NPWP_CHARS_REGEX = /^[\d.\s-]+$/;
const ALL_ZEROS_REGEX = /^0+$/;
const SIX_DIGITS_REGEX = /^\d{6}$/;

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

  const ch = (typeof maskChar === 'string' && Array.from(maskChar)[0]) || '*';

  if (digits.length === 15) {
    const m3 = ch.repeat(3);
    return `${digits.slice(0, 2)}.${m3}.${m3}.${ch}-${m3}.${digits.slice(12, 15)}`;
  }

  const m4 = ch.repeat(4);
  return `${digits.slice(0, 4)} ${m4} ${m4} ${digits.slice(12, 16)}`;
}

/**
 * Classifies a valid 16-digit NPWP into its statutory category under PMK 112/PMK.03/2022:
 * `'corporate-or-nonresident'` when prefixed with `'0'`, or `'individual-wni'` (NIK-based) otherwise.
 * Returns `null` if the input is not a valid 16-digit NPWP.
 */
export function classifyNpwp16(input: string): Npwp16TaxpayerCategory | null {
  const digits = cleanNpwp(input);
  if (!digits || digits.length !== 16) {
    return null;
  }

  return digits.startsWith('0') ? 'corporate-or-nonresident' : 'individual-wni';
}

/**
 * Strips valid separators (`.`, `-`, spaces) from a 22-digit DJP Coretax NITKU
 * (*Nomor Identitas Tempat Kegiatan Usaha*) and validates that its 16-digit taxpayer
 * prefix is non-zero. Returns `null` if invalid.
 */
export function cleanNitku(input: string): string | null {
  if (typeof input !== 'string') {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed || !ALLOWED_NPWP_CHARS_REGEX.test(trimmed)) {
    return null;
  }

  const digits = trimmed.replace(/[.\s-]/g, '');
  if (digits.length !== 22) {
    return null;
  }

  const taxpayerPrefix = digits.slice(0, 16);
  if (ALL_ZEROS_REGEX.test(taxpayerPrefix)) {
    return null;
  }

  return digits;
}

/**
 * Checks whether an input has a valid 22-digit DJP Coretax NITKU structure.
 */
export function isValidNitku(input: string): boolean {
  return cleanNitku(input) !== null;
}

/**
 * Parses a valid 22-digit DJP Coretax NITKU into its 16-digit taxpayer NPWP,
 * 6-digit branch sequence (`'000000'` for headquarters), and statutory category.
 * Returns `null` if invalid.
 */
export function parseNitku(input: string): ParsedNitku | null {
  const digits = cleanNitku(input);
  if (!digits) {
    return null;
  }

  const npwp16 = digits.slice(0, 16);
  const branchSequence = digits.slice(16, 22);

  return {
    nitku: digits,
    npwp16,
    branchSequence,
    isHeadquarters: branchSequence === '000000',
    taxpayerCategory: npwp16.startsWith('0')
      ? 'corporate-or-nonresident'
      : 'individual-wni',
  };
}

/**
 * Builds a 22-digit DJP Coretax NITKU from a valid 15-digit or 16-digit NPWP and an optional
 * 6-digit branch sequence (defaults to `'000000'` for headquarters / *Kantor Pusat*).
 * Automatically converts a 15-digit corporate NPWP to 16 digits by prepending `'0'`.
 */
export function toNitku(
  npwpInput: string,
  branchSequence: string | number = '000000',
): string | null {
  const cleanedNpwp = cleanNpwp(npwpInput);
  if (!cleanedNpwp) {
    return null;
  }

  const npwp16 = cleanedNpwp.length === 15 ? `0${cleanedNpwp}` : cleanedNpwp;

  let seq: string;
  if (typeof branchSequence === 'number') {
    if (!Number.isInteger(branchSequence) || branchSequence < 0 || branchSequence > 999999) {
      return null;
    }
    seq = String(branchSequence).padStart(6, '0');
  } else if (typeof branchSequence === 'string') {
    const trimmedSeq = branchSequence.trim();
    if (!/^\d{1,6}$/.test(trimmedSeq)) {
      return null;
    }
    seq = trimmedSeq.padStart(6, '0');
  } else {
    return null;
  }

  if (!SIX_DIGITS_REGEX.test(seq)) {
    return null;
  }

  return `${npwp16}${seq}`;
}

/**
 * Formats a 22-digit Coretax NITKU as `'XXXX XXXX XXXX XXXX - XXXXXX'` (`'spaced'`)
 * or `'XXXX.XXXX.XXXX.XXXX.XXXXXX'` (`'dotted'`). Returns `null` if invalid.
 */
export function formatNitku(
  input: string,
  options: FormatNitkuOptions = {},
): string | null {
  const digits = cleanNitku(input);
  if (!digits) {
    return null;
  }

  if (options.style === 'dotted') {
    return `${digits.slice(0, 4)}.${digits.slice(4, 8)}.${digits.slice(8, 12)}.${digits.slice(12, 16)}.${digits.slice(16, 22)}`;
  }

  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)} ${digits.slice(12, 16)} - ${digits.slice(16, 22)}`;
}

/**
 * Masks the middle 8 digits of the taxpayer root in a 22-digit Coretax NITKU
 * while keeping the branch sequence visible (`'3174 **** **** 0001 - 000000'`).
 * Returns `null` if invalid.
 */
export function maskNitku(input: string, maskChar: string = '*'): string | null {
  const digits = cleanNitku(input);
  if (!digits) {
    return null;
  }

  const ch = (typeof maskChar === 'string' && Array.from(maskChar)[0]) || '*';
  const m4 = ch.repeat(4);
  return `${digits.slice(0, 4)} ${m4} ${m4} ${digits.slice(12, 16)} - ${digits.slice(16, 22)}`;
}
