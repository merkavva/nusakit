/**
 * Institutional category of an Indonesian bank in the Bank Indonesia clearing directory.
 */
export type BankCategory = 'state-owned' | 'private' | 'sharia' | 'digital' | 'regional';

/**
 * Metadata for an Indonesian bank registered in BI-FAST / RTGS / ATM Bersama clearing.
 */
export interface IndonesianBank {
  /** Official 3-digit Bank Indonesia / interbank switching code (e.g. `'014'` for BCA). */
  code: string;
  /** Common display name used in Indonesian payment UIs. */
  name: string;
  /** Official legal entity name. */
  legalName: string;
  /** Bank category. */
  category: BankCategory;
  /** Common consumer brand aliases or abbreviations (lowercase). */
  aliases: readonly string[];
}

/**
 * Curated offline directory of major Indonesian banks and their official 3-digit
 * interbank clearing codes (state-owned Himbara, private, Sharia, digital, and regional BPD).
 */
export const INDONESIAN_BANKS: readonly IndonesianBank[] = [
  // State-Owned (Himbara)
  { code: '002', name: 'BRI', legalName: 'PT Bank Rakyat Indonesia (Persero) Tbk', category: 'state-owned', aliases: ['bank rakyat indonesia', 'brimo'] },
  { code: '008', name: 'Bank Mandiri', legalName: 'PT Bank Mandiri (Persero) Tbk', category: 'state-owned', aliases: ['mandiri', 'livin'] },
  { code: '009', name: 'BNI', legalName: 'PT Bank Negara Indonesia (Persero) Tbk', category: 'state-owned', aliases: ['bank negara indonesia', 'wondr'] },
  { code: '200', name: 'BTN', legalName: 'PT Bank Tabungan Negara (Persero) Tbk', category: 'state-owned', aliases: ['bank tabungan negara', 'bale'] },

  // Major Private Banks
  { code: '014', name: 'BCA', legalName: 'PT Bank Central Asia Tbk', category: 'private', aliases: ['bank central asia', 'mybca'] },
  { code: '022', name: 'CIMB Niaga', legalName: 'PT Bank CIMB Niaga Tbk', category: 'private', aliases: ['cimb', 'octo'] },
  { code: '013', name: 'Bank Permata', legalName: 'PT Bank Permata Tbk', category: 'private', aliases: ['permata', 'permatame'] },
  { code: '011', name: 'Bank Danamon', legalName: 'PT Bank Danamon Indonesia Tbk', category: 'private', aliases: ['danamon', 'd-bank'] },
  { code: '016', name: 'Maybank Indonesia', legalName: 'PT Bank Maybank Indonesia Tbk', category: 'private', aliases: ['maybank', 'm2u'] },
  { code: '019', name: 'Bank Panin', legalName: 'PT Bank Pan Indonesia Tbk', category: 'private', aliases: ['panin'] },
  { code: '023', name: 'UOB Indonesia', legalName: 'PT Bank UOB Indonesia', category: 'private', aliases: ['uob', 'tmrw'] },
  { code: '028', name: 'OCBC Indonesia', legalName: 'PT Bank OCBC NISP Tbk', category: 'private', aliases: ['ocbc', 'nisp', 'ocbc nisp'] },
  { code: '046', name: 'DBS Indonesia', legalName: 'PT Bank DBS Indonesia', category: 'private', aliases: ['dbs', 'digibank'] },
  { code: '087', name: 'HSBC Indonesia', legalName: 'PT Bank HSBC Indonesia', category: 'private', aliases: ['hsbc'] },
  { code: '153', name: 'Bank Sinarmas', legalName: 'PT Bank Sinarmas Tbk', category: 'private', aliases: ['sinarmas'] },
  { code: '213', name: 'SMBC Indonesia', legalName: 'PT Bank SMBC Indonesia Tbk', category: 'private', aliases: ['btpn', 'jenius', 'smbc'] },
  { code: '426', name: 'Bank Mega', legalName: 'PT Bank Mega Tbk', category: 'private', aliases: ['mega', 'm-smile'] },

  // Sharia Banks
  { code: '451', name: 'BSI', legalName: 'PT Bank Syariah Indonesia Tbk', category: 'sharia', aliases: ['bank syariah indonesia', 'byond'] },
  { code: '147', name: 'Bank Muamalat', legalName: 'PT Bank Muamalat Indonesia Tbk', category: 'sharia', aliases: ['muamalat'] },
  { code: '506', name: 'Bank Mega Syariah', legalName: 'PT Bank Mega Syariah', category: 'sharia', aliases: ['mega syariah'] },
  { code: '536', name: 'BCA Syariah', legalName: 'PT Bank BCA Syariah', category: 'sharia', aliases: ['bcas'] },
  { code: '947', name: 'Bank Aladin Syariah', legalName: 'PT Bank Aladin Syariah Tbk', category: 'sharia', aliases: ['aladin'] },

  // Digital Banks
  { code: '501', name: 'BCA Digital (blu)', legalName: 'PT Bank Digital BCA', category: 'digital', aliases: ['blu', 'bca digital'] },
  { code: '535', name: 'SeaBank', legalName: 'PT Bank Seabank Indonesia', category: 'digital', aliases: ['seabank', 'sea bank'] },
  { code: '542', name: 'Bank Jago', legalName: 'PT Bank Jago Tbk', category: 'digital', aliases: ['jago'] },
  { code: '490', name: 'Bank Neo Commerce', legalName: 'PT Bank Neo Commerce Tbk', category: 'digital', aliases: ['bnc', 'neobank', 'neo'] },
  { code: '562', name: 'Superbank', legalName: 'PT Super Bank Indonesia', category: 'digital', aliases: ['super bank', 'fama'] },
  { code: '567', name: 'Allo Bank', legalName: 'PT Allo Bank Indonesia Tbk', category: 'digital', aliases: ['allo'] },
  { code: '459', name: 'Krom Bank', legalName: 'PT Krom Bank Indonesia Tbk', category: 'digital', aliases: ['krom'] },
  { code: '553', name: 'hibank', legalName: 'PT Bank Hibank Indonesia', category: 'digital', aliases: ['mayora'] },

  // Regional Development Banks (BPD)
  { code: '110', name: 'Bank BJB', legalName: 'PT Bank Pembangunan Daerah Jawa Barat dan Banten Tbk', category: 'regional', aliases: ['bjb', 'bpd jabar'] },
  { code: '111', name: 'Bank DKI', legalName: 'PT Bank DKI', category: 'regional', aliases: ['dki', 'jakone'] },
  { code: '112', name: 'Bank BPD DIY', legalName: 'PT Bank Pembangunan Daerah Daerah Istimewa Yogyakarta', category: 'regional', aliases: ['bpd diy', 'jogja'] },
  { code: '113', name: 'Bank Jateng', legalName: 'PT Bank Pembangunan Daerah Jawa Tengah', category: 'regional', aliases: ['bpd jateng'] },
  { code: '114', name: 'Bank Jatim', legalName: 'PT Bank Pembangunan Daerah Jawa Timur Tbk', category: 'regional', aliases: ['bpd jatim'] },
  { code: '117', name: 'Bank Sumut', legalName: 'PT Bank Pembangunan Daerah Sumatera Utara', category: 'regional', aliases: ['bpd sumut'] },
  { code: '118', name: 'Bank Nagari', legalName: 'PT Bank Pembangunan Daerah Sumatera Barat', category: 'regional', aliases: ['bpd sumbar', 'nagari'] },
  { code: '124', name: 'Bank Kaltimtara', legalName: 'PT Bank Pembangunan Daerah Kalimantan Timur dan Kalimantan Utara', category: 'regional', aliases: ['bpd kaltim', 'kaltimtara'] },
  { code: '126', name: 'Bank Sulselbar', legalName: 'PT Bank Pembangunan Daerah Sulawesi Selatan dan Sulawesi Barat', category: 'regional', aliases: ['bpd sulsel', 'sulselbar'] },
  { code: '129', name: 'Bank BPD Bali', legalName: 'PT Bank Pembangunan Daerah Bali', category: 'regional', aliases: ['bpd bali'] },
  { code: '132', name: 'Bank Papua', legalName: 'PT Bank Pembangunan Daerah Papua', category: 'regional', aliases: ['bpd papua'] },
];

const BANK_BY_CODE: ReadonlyMap<string, IndonesianBank> = new Map(
  INDONESIAN_BANKS.map((bank) => [bank.code, bank]),
);

const BANK_CODE_REGEX = /^\d{1,3}$/;

/**
 * Normalizes a 1–3 digit numeric bank code into a zero-padded 3-digit string (e.g. `14` -> `'014'`).
 * Returns `null` if the input is not a valid positive 1–3 digit code.
 */
export function formatBankCode(code: string | number): string | null {
  let raw: string;
  if (typeof code === 'number') {
    if (!Number.isInteger(code)) {
      return null;
    }
    raw = String(code);
  } else if (typeof code === 'string') {
    raw = code.trim();
  } else {
    return null;
  }

  if (!raw || !BANK_CODE_REGEX.test(raw)) {
    return null;
  }

  const padded = raw.padStart(3, '0');
  if (padded === '000') {
    return null;
  }

  return padded;
}

/**
 * Looks up an Indonesian bank by its 3-digit clearing code (accepts `'014'`, `'14'`, or `14`).
 * Returns `null` if the code is unknown or invalid.
 */
export function getBankByCode(code: string | number): IndonesianBank | null {
  const normalized = formatBankCode(code);
  if (!normalized) {
    return null;
  }

  return BANK_BY_CODE.get(normalized) ?? null;
}

/**
 * Checks whether a bank code corresponds to a known Indonesian bank in {@link INDONESIAN_BANKS}.
 */
export function isValidBankCode(code: string | number): boolean {
  return getBankByCode(code) !== null;
}

/**
 * Searches Indonesian banks by code, display name, legal name, consumer app alias (e.g. `'blu'`, `'jenius'`, `'livin'`),
 * or optional category filter.
 */
export function searchBanks(
  query: string,
  options: { category?: BankCategory } = {},
): IndonesianBank[] {
  if (typeof query !== 'string') {
    return [];
  }

  const q = query.trim().toLowerCase();
  const paddedQuery = formatBankCode(q);

  return INDONESIAN_BANKS.filter((bank) => {
    if (options.category && bank.category !== options.category) {
      return false;
    }
    if (!q) {
      return true;
    }
    if (paddedQuery && bank.code === paddedQuery) {
      return true;
    }
    return (
      bank.code.includes(q) ||
      bank.name.toLowerCase().includes(q) ||
      bank.legalName.toLowerCase().includes(q) ||
      bank.aliases.some((alias) => alias.includes(q))
    );
  });
}
