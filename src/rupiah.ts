/**
 * Options for {@link formatRupiah}.
 */
export interface FormatRupiahOptions {
  /** Currency symbol prefix (default: `'Rp'`). Pass `''` to omit the symbol. */
  symbol?: string;
  /** Whether to insert a space after the currency symbol (default: `true`). */
  spaceAfterSymbol?: boolean;
  /** Number of decimal digits to render (default: `0`). */
  decimals?: number;
  /** Decimal separator character (default: `','`). */
  decimalSeparator?: string;
  /** Thousands grouping separator character (default: `'.'`). */
  thousandSeparator?: string;
  /** How negative values are displayed (default: `'minus-before-symbol'`). */
  negativeFormat?: 'minus-before-symbol' | 'minus-after-symbol' | 'parentheses';
}

/**
 * Options for {@link terbilang}.
 */
export interface TerbilangOptions {
  /** Appends `'rupiah'` (and `'... sen'` for fractional cents) when `true` (default: `false`). */
  currency?: boolean;
  /** Letter casing for the output text (default: `'lower'`). */
  casing?: 'lower' | 'title' | 'sentence' | 'upper';
}

interface ParsedDecimal {
  negative: boolean;
  intDigits: string;
  fracDigits: string;
}

const BASIC_WORDS = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
] as const;

const DIGIT_WORDS = [
  'nol',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
] as const;

const SCALE_WORDS = [
  '',
  'ribu',
  'juta',
  'miliar',
  'triliun',
  'kuadriliun',
  'kuintiliun',
  'sekstiliun',
] as const;

const NUMERIC_STRING_REGEX = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

function parseNumericInput(amount: number | bigint | string): ParsedDecimal {
  if (typeof amount === 'bigint') {
    const negative = amount < 0n;
    const abs = negative ? -amount : amount;
    return { negative, intDigits: abs.toString(), fracDigits: '' };
  }

  let raw: string;
  if (typeof amount === 'number') {
    if (!Number.isFinite(amount)) {
      throw new RangeError('Amount must be a finite number.');
    }
    if (Object.is(amount, -0) || amount === 0) {
      return { negative: false, intDigits: '0', fracDigits: '' };
    }
    raw = expandExponential(amount.toString());
  } else if (typeof amount === 'string') {
    const trimmed = amount.trim();
    if (!NUMERIC_STRING_REGEX.test(trimmed)) {
      throw new RangeError(`Invalid numeric string: "${amount}"`);
    }
    raw = trimmed;
  } else {
    throw new RangeError('Amount must be a number, bigint, or numeric string.');
  }

  let negative = false;
  if (raw.startsWith('-')) {
    negative = true;
    raw = raw.slice(1);
  } else if (raw.startsWith('+')) {
    raw = raw.slice(1);
  }

  const dotIdx = raw.indexOf('.');
  let intPart = dotIdx === -1 ? raw : raw.slice(0, dotIdx);
  const fracPart = dotIdx === -1 ? '' : raw.slice(dotIdx + 1);

  intPart = intPart.replace(/^0+/, '') || '0';
  return { negative, intDigits: intPart, fracDigits: fracPart };
}

function expandExponential(numStr: string): string {
  const lower = numStr.toLowerCase();
  const eIdx = lower.indexOf('e');
  if (eIdx === -1) {
    return numStr;
  }

  const sign = lower.startsWith('-') ? '-' : '';
  const mantissa = lower.slice(sign ? 1 : 0, eIdx);
  const exponent = Number(lower.slice(eIdx + 1));

  const dotIdx = mantissa.indexOf('.');
  const digits = (dotIdx === -1 ? mantissa : mantissa.replace('.', '')).replace(/^0+/, '') || '0';
  if (digits === '0') {
    return '0';
  }
  const decimalsInMantissa = dotIdx === -1 ? 0 : mantissa.length - dotIdx - 1;
  const shift = exponent - decimalsInMantissa;

  if (shift >= 0) {
    return `${sign}${digits}${'0'.repeat(shift)}`;
  }

  const pos = digits.length + shift;
  if (pos > 0) {
    return `${sign}${digits.slice(0, pos)}.${digits.slice(pos)}`;
  }
  return `${sign}0.${'0'.repeat(-pos)}${digits}`;
}

function roundDecimal(
  parsed: ParsedDecimal,
  decimals: number,
): { negative: boolean; intDigits: string; fracDigits: string } {
  const paddedFrac = parsed.fracDigits.padEnd(decimals + 1, '0');
  const keptFrac = paddedFrac.slice(0, decimals);
  const nextDigit = Number(paddedFrac[decimals] ?? '0');

  let combined = BigInt(`${parsed.intDigits}${keptFrac}`);
  if (nextDigit >= 5) {
    combined += 1n;
  }

  if (combined === 0n) {
    return {
      negative: false,
      intDigits: '0',
      fracDigits: '0'.repeat(decimals),
    };
  }

  const combinedStr = combined.toString().padStart(decimals + 1, '0');
  const intDigits = decimals === 0 ? combinedStr : combinedStr.slice(0, -decimals);
  const fracDigits = decimals === 0 ? '' : combinedStr.slice(-decimals);

  return {
    negative: parsed.negative,
    intDigits,
    fracDigits,
  };
}

function addThousandSeparators(intDigits: string, separator: string): string {
  if (!separator) {
    return intDigits;
  }
  return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

/**
 * Formats a number, bigint, or numeric string as Indonesian Rupiah (`Rp`).
 *
 * @throws {RangeError} When `amount` is `NaN`, `Infinity`, or a non-numeric string,
 * or when `decimals` is outside `0..20`.
 *
 * @example
 * formatRupiah(1500000) // 'Rp 1.500.000'
 * formatRupiah(-50000, { negativeFormat: 'parentheses' }) // '(Rp 50.000)'
 */
export function formatRupiah(
  amount: number | bigint | string,
  options: FormatRupiahOptions = {},
): string {
  const {
    symbol = 'Rp',
    spaceAfterSymbol = true,
    decimals = 0,
    decimalSeparator = ',',
    thousandSeparator = '.',
    negativeFormat = 'minus-before-symbol',
  } = options;

  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 20) {
    throw new RangeError('options.decimals must be an integer between 0 and 20.');
  }

  const parsed = parseNumericInput(amount);
  const rounded = roundDecimal(parsed, decimals);

  const intFormatted = addThousandSeparators(rounded.intDigits, thousandSeparator);
  const numStr =
    decimals > 0 ? `${intFormatted}${decimalSeparator}${rounded.fracDigits}` : intFormatted;
  const prefix = symbol ? (spaceAfterSymbol ? `${symbol} ` : symbol) : '';

  if (!rounded.negative) {
    return `${prefix}${numStr}`;
  }

  switch (negativeFormat) {
    case 'minus-before-symbol':
      return `-${prefix}${numStr}`;
    case 'minus-after-symbol':
      return `${prefix}-${numStr}`;
    case 'parentheses':
      return `(${prefix}${numStr})`;
  }
}

/**
 * Parses a formatted Indonesian Rupiah string back into a JavaScript `number`.
 * Returns `null` if the string is empty or malformed.
 *
 * @example
 * parseRupiah('Rp 1.500.000') // 1500000
 * parseRupiah('(Rp 50.000,50)') // -50000.5
 */
export function parseRupiah(input: string): number | null {
  if (typeof input !== 'string') {
    return null;
  }

  let working = input.trim();
  if (!working) {
    return null;
  }

  let isNegative = false;
  if (working.startsWith('(') && working.endsWith(')')) {
    isNegative = true;
    working = working.slice(1, -1).trim();
  }

  // Optional leading sign before currency label
  if (working.startsWith('-')) {
    if (isNegative) {
      return null;
    }
    isNegative = true;
    working = working.slice(1).trim();
  } else if (working.startsWith('+')) {
    if (isNegative) {
      return null;
    }
    working = working.slice(1).trim();
  }

  // Strip optional Indonesian currency marker (Rp / IDR)
  working = working.replace(/^(?:rp\.?|idr)\s*/i, '').trim();

  // Optional sign directly after currency label (e.g. 'Rp -50.000')
  if (working.startsWith('-')) {
    if (isNegative) {
      return null;
    }
    isNegative = true;
    working = working.slice(1).trim();
  } else if (working.startsWith('+')) {
    working = working.slice(1).trim();
  }

  // Strip optional trailing IDR / Rp marker
  working = working.replace(/\s*(?:rp\.?|idr)$/i, '').trim();

  if (!working) {
    return null;
  }

  // Validate strict Indonesian number grouping: 1.500.000,50 or 1500000 or 1500,50
  const idNumericPattern = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/;
  if (!idNumericPattern.test(working)) {
    return null;
  }

  const normalized = working.replace(/\./g, '').replace(',', '.');
  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return null;
  }

  if (value === 0) {
    return 0;
  }
  return isNegative ? -value : value;
}

function convertUnder1000(n: number): string {
  if (n === 0) {
    return '';
  }
  if (n < 12) {
    return BASIC_WORDS[n] ?? '';
  }
  if (n < 20) {
    return `${BASIC_WORDS[n - 10] ?? ''} belas`;
  }
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return ones === 0
      ? `${BASIC_WORDS[tens] ?? ''} puluh`
      : `${BASIC_WORDS[tens] ?? ''} puluh ${BASIC_WORDS[ones] ?? ''}`;
  }

  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const hundredsText = hundreds === 1 ? 'seratus' : `${BASIC_WORDS[hundreds] ?? ''} ratus`;
  return rem === 0 ? hundredsText : `${hundredsText} ${convertUnder1000(rem)}`;
}

function convertBigIntToWords(value: bigint): string {
  if (value === 0n) {
    return 'nol';
  }

  const chunks: number[] = [];
  let remaining = value;
  while (remaining > 0n) {
    chunks.push(Number(remaining % 1000n));
    remaining /= 1000n;
  }

  if (chunks.length > SCALE_WORDS.length) {
    throw new RangeError('Amount exceeds maximum supported scale for terbilang.');
  }

  const parts: string[] = [];
  for (let i = chunks.length - 1; i >= 0; i -= 1) {
    const chunk = chunks[i] ?? 0;
    if (chunk === 0) {
      continue;
    }

    if (i === 1 && chunk === 1) {
      parts.push('seribu');
    } else {
      const scale = SCALE_WORDS[i] ?? '';
      const words = convertUnder1000(chunk);
      parts.push(scale ? `${words} ${scale}` : words);
    }
  }

  return parts.join(' ');
}

function applyCasing(text: string, casing: TerbilangOptions['casing']): string {
  switch (casing) {
    case 'upper':
      return text.toUpperCase();
    case 'sentence':
      return text.charAt(0).toUpperCase() + text.slice(1);
    case 'title':
      return text
        .split(' ')
        .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : word))
        .join(' ');
    case 'lower':
    default:
      return text;
  }
}

/**
 * Converts a number, bigint, or numeric string into Indonesian words (terbilang)
 * following standard KBBI rules (`seribu`, `sebelas`, `satu juta`, `miliar`, etc.).
 *
 * @throws {RangeError} When `amount` is invalid or exceeds supported scale (`sekstiliun`).
 *
 * @example
 * terbilang(101000) // 'seratus satu ribu'
 * terbilang(1500.5, { currency: true }) // 'seribu lima ratus rupiah lima puluh sen'
 */
export function terbilang(
  amount: number | bigint | string,
  options: TerbilangOptions = {},
): string {
  const { currency = false, casing = 'lower' } = options;
  const parsed = parseNumericInput(amount);

  if (currency) {
    const rounded = roundDecimal(parsed, 2);
    const intVal = BigInt(rounded.intDigits);
    const centsVal = Number(rounded.fracDigits);

    if (intVal === 0n && centsVal === 0) {
      return applyCasing('nol rupiah', casing);
    }

    const segments: string[] = [];
    if (rounded.negative) {
      segments.push('minus');
    }
    segments.push(convertBigIntToWords(intVal), 'rupiah');
    if (centsVal > 0) {
      segments.push(convertUnder1000(centsVal), 'sen');
    }

    return applyCasing(segments.join(' '), casing);
  }

  const intVal = BigInt(parsed.intDigits);
  const trimmedFrac = parsed.fracDigits.replace(/0+$/, '');

  if (intVal === 0n && !trimmedFrac) {
    return applyCasing('nol', casing);
  }

  const segments: string[] = [];
  if (parsed.negative) {
    segments.push('minus');
  }
  segments.push(convertBigIntToWords(intVal));

  if (trimmedFrac) {
    segments.push('koma');
    for (const ch of trimmedFrac) {
      segments.push(DIGIT_WORDS[Number(ch)] ?? 'nol');
    }
  }

  return applyCasing(segments.join(' '), casing);
}
