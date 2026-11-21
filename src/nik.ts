/**
 * Gender encoded in an Indonesian NIK (`DD` for male, `DD + 40` for female).
 */
export type NikGender = 'male' | 'female';

/**
 * Options for {@link parseNik} and {@link isValidNik}.
 */
export interface ParseNikOptions {
  /**
   * 4-digit reference year used to resolve the 2-digit birth year `YY` into a century
   * (default: current UTC year). Any `YY` producing a year above `referenceYear` resolves
   * to the previous century.
   */
  referenceYear?: number;
}

/**
 * Structured metadata extracted offline from a valid 16-digit Indonesian NIK.
 */
export interface ParsedNik {
  nik: string;
  provinceCode: string;
  provinceName: string;
  regencyCode: string;
  districtCode: string;
  /** First 6 digits (`provinceCode + regencyCode + districtCode`). */
  regionCode: string;
  gender: NikGender;
  birthDate: {
    day: number;
    month: number;
    year: number;
    /** ISO-8601 date string (`YYYY-MM-DD`). */
    iso: string;
  };
  sequence: string;
}

/**
 * All 38 official Kemendagri province codes in Indonesia, including the Papua provinces (91–96).
 */
export const PROVINCE_CODES: Readonly<Record<string, string>> = {
  '11': 'Aceh',
  '12': 'Sumatera Utara',
  '13': 'Sumatera Barat',
  '14': 'Riau',
  '15': 'Jambi',
  '16': 'Sumatera Selatan',
  '17': 'Bengkulu',
  '18': 'Lampung',
  '19': 'Kepulauan Bangka Belitung',
  '21': 'Kepulauan Riau',
  '31': 'DKI Jakarta',
  '32': 'Jawa Barat',
  '33': 'Jawa Tengah',
  '34': 'DI Yogyakarta',
  '35': 'Jawa Timur',
  '36': 'Banten',
  '51': 'Bali',
  '52': 'Nusa Tenggara Barat',
  '53': 'Nusa Tenggara Timur',
  '61': 'Kalimantan Barat',
  '62': 'Kalimantan Tengah',
  '63': 'Kalimantan Selatan',
  '64': 'Kalimantan Timur',
  '65': 'Kalimantan Utara',
  '71': 'Sulawesi Utara',
  '72': 'Sulawesi Tengah',
  '73': 'Sulawesi Selatan',
  '74': 'Sulawesi Tenggara',
  '75': 'Gorontalo',
  '76': 'Sulawesi Barat',
  '81': 'Maluku',
  '82': 'Maluku Utara',
  '91': 'Papua',
  '92': 'Papua Barat',
  '93': 'Papua Selatan',
  '94': 'Papua Tengah',
  '95': 'Papua Pegunungan',
  '96': 'Papua Barat Daya',
};

const NIK_REGEX = /^\d{16}$/;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Parses and validates the structure of a 16-digit Indonesian NIK completely offline
 * (no Dukcapil registry lookup). Checks province code, non-zero region/sequence segments,
 * gender offset (`+40` for female), and calendar validity including leap years.
 *
 * Returns `null` if the NIK fails structural validation.
 */
export function parseNik(nik: string, options: ParseNikOptions = {}): ParsedNik | null {
  if (typeof nik !== 'string') {
    return null;
  }

  const clean = nik.trim();
  if (!NIK_REGEX.test(clean)) {
    return null;
  }

  const provinceCode = clean.slice(0, 2);
  const provinceName = PROVINCE_CODES[provinceCode];
  if (!provinceName) {
    return null;
  }

  const regencyCode = clean.slice(2, 4);
  const districtCode = clean.slice(4, 6);
  const sequence = clean.slice(12, 16);

  if (regencyCode === '00' || districtCode === '00' || sequence === '0000') {
    return null;
  }

  const rawDay = Number(clean.slice(6, 8));
  const month = Number(clean.slice(8, 10));
  const year2 = Number(clean.slice(10, 12));

  if (month < 1 || month > 12) {
    return null;
  }

  let gender: NikGender;
  let day: number;
  if (rawDay >= 41 && rawDay <= 71) {
    gender = 'female';
    day = rawDay - 40;
  } else if (rawDay >= 1 && rawDay <= 31) {
    gender = 'male';
    day = rawDay;
  } else {
    return null;
  }

  const refYear = options.referenceYear ?? new Date().getUTCFullYear();
  const baseCentury = Math.floor(refYear / 100) * 100;
  const candidateYear = baseCentury + year2;
  const birthYear = candidateYear > refYear ? candidateYear - 100 : candidateYear;

  const utcCheck = new Date(Date.UTC(birthYear, month - 1, day));
  if (
    utcCheck.getUTCFullYear() !== birthYear ||
    utcCheck.getUTCMonth() !== month - 1 ||
    utcCheck.getUTCDate() !== day
  ) {
    return null;
  }

  return {
    nik: clean,
    provinceCode,
    provinceName,
    regencyCode,
    districtCode,
    regionCode: clean.slice(0, 6),
    gender,
    birthDate: {
      day,
      month,
      year: birthYear,
      iso: `${String(birthYear).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`,
    },
    sequence,
  };
}

/**
 * Checks whether a 16-digit Indonesian NIK is structurally valid.
 */
export function isValidNik(nik: string, options?: ParseNikOptions): boolean {
  return parseNik(nik, options) !== null;
}

/**
 * Masks the middle 8 digits of a valid 16-digit NIK (`3174********0001`).
 * Returns `null` if the NIK is invalid.
 */
export function maskNik(nik: string, maskChar: string = '*'): string | null {
  const parsed = parseNik(nik);
  if (!parsed) {
    return null;
  }

  const ch = maskChar.charAt(0) || '*';
  return `${parsed.nik.slice(0, 4)}${ch.repeat(8)}${parsed.nik.slice(12, 16)}`;
}
