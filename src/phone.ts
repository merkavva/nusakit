/**
 * Major Indonesian mobile network carriers identifiable by MSISDN prefix.
 */
export type IndonesianCarrier =
  | 'Telkomsel'
  | 'Indosat'
  | 'Tri'
  | 'XL'
  | 'AXIS'
  | 'Smartfren';

/**
 * Output format styles supported for normalized Indonesian phone numbers.
 */
export type PhoneFormat = 'e164' | 'local' | 'international' | 'whatsapp';

/**
 * Formatting options for {@link formatPhone}.
 */
export interface FormatPhoneOptions {
  /** Target format style (default: `'international'`). */
  format?: PhoneFormat;
  /** Group separator used in `'international'` and `'local'` formatted output (default: `'-'`). */
  separator?: string;
}

const CARRIER_PREFIXES: Readonly<Record<string, IndonesianCarrier>> = {
  // Telkomsel
  '0811': 'Telkomsel',
  '0812': 'Telkomsel',
  '0813': 'Telkomsel',
  '0821': 'Telkomsel',
  '0822': 'Telkomsel',
  '0823': 'Telkomsel',
  '0851': 'Telkomsel',
  '0852': 'Telkomsel',
  '0853': 'Telkomsel',
  // Indosat Ooredoo Hutchison
  '0814': 'Indosat',
  '0815': 'Indosat',
  '0816': 'Indosat',
  '0855': 'Indosat',
  '0856': 'Indosat',
  '0857': 'Indosat',
  '0858': 'Indosat',
  // Tri (3)
  '0895': 'Tri',
  '0896': 'Tri',
  '0897': 'Tri',
  '0898': 'Tri',
  '0899': 'Tri',
  // XL Axiata
  '0817': 'XL',
  '0818': 'XL',
  '0819': 'XL',
  '0859': 'XL',
  '0877': 'XL',
  '0878': 'XL',
  '0879': 'XL',
  // AXIS
  '0831': 'AXIS',
  '0832': 'AXIS',
  '0833': 'AXIS',
  '0838': 'AXIS',
  // Smartfren
  '0881': 'Smartfren',
  '0882': 'Smartfren',
  '0883': 'Smartfren',
  '0884': 'Smartfren',
  '0885': 'Smartfren',
  '0886': 'Smartfren',
  '0887': 'Smartfren',
  '0888': 'Smartfren',
  '0889': 'Smartfren',
};

const LOCAL_MOBILE_REGEX = /^08[1-9]\d{7,10}$/;
const ALLOWED_PHONE_CHARS_REGEX = /^[+\d\s().-]+$/;

/**
 * Parses a messy Indonesian mobile number string into canonical local format (`08...`).
 * Returns `null` if the input is not a valid Indonesian mobile number (10–13 local digits).
 */
function parseToLocal(input: string): string | null {
  if (typeof input !== 'string') {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed || !ALLOWED_PHONE_CHARS_REGEX.test(trimmed)) {
    return null;
  }

  const compact = trimmed.replace(/[\s().-]/g, '');
  // Reject '+' anywhere except the leading character after stripping formatting punctuation
  const plusIndex = compact.indexOf('+');
  if (plusIndex > 0 || (plusIndex === 0 && compact.indexOf('+', 1) !== -1)) {
    return null;
  }

  let local: string;

  if (compact.startsWith('+')) {
    if (!compact.startsWith('+62')) {
      return null;
    }
    const rest = compact.slice(3);
    local = rest.startsWith('0') ? rest : `0${rest}`;
  } else if (compact.startsWith('62')) {
    const rest = compact.slice(2);
    local = rest.startsWith('0') ? rest : `0${rest}`;
  } else if (compact.startsWith('8')) {
    local = `0${compact}`;
  } else if (compact.startsWith('0')) {
    local = compact;
  } else {
    return null;
  }

  return LOCAL_MOBILE_REGEX.test(local) ? local : null;
}

function groupSubscriberDigits(nationalNumber: string, separator: string): string {
  // nationalNumber starts with '8' and has 9..12 digits (local length 10..13)
  if (nationalNumber.length <= 9) {
    return `${nationalNumber.slice(0, 3)}${separator}${nationalNumber.slice(3, 6)}${separator}${nationalNumber.slice(6)}`;
  }
  return `${nationalNumber.slice(0, 3)}${separator}${nationalNumber.slice(3, 7)}${separator}${nationalNumber.slice(7)}`;
}

/**
 * Validates whether an input string represents a valid Indonesian mobile phone number
 * (10–13 digits in local `08...` form, excluding `080x` service/toll-free prefixes).
 *
 * @example
 * isValidPhone('+62 812-3456-7890') // true
 * isValidPhone('08001234567') // false
 */
export function isValidPhone(input: string): boolean {
  return parseToLocal(input) !== null;
}

/**
 * Normalizes an Indonesian mobile number into canonical E.164, local, WhatsApp, or
 * international grouped form. Returns `null` if the input is invalid.
 *
 * @example
 * normalizePhone('0812-3456-7890') // '+6281234567890'
 * normalizePhone('+62 812 3456 7890', 'local') // '081234567890'
 * normalizePhone('0812-3456-7890', 'whatsapp') // '6281234567890'
 */
export function normalizePhone(
  input: string,
  format: PhoneFormat = 'e164',
): string | null {
  const local = parseToLocal(input);
  if (!local) {
    return null;
  }

  const national = local.slice(1);
  switch (format) {
    case 'e164':
      return `+62${national}`;
    case 'local':
      return local;
    case 'whatsapp':
      return `62${national}`;
    case 'international':
      return `+62 ${groupSubscriberDigits(national, '-')}`;
  }
}

/**
 * Formats a valid Indonesian mobile number with human-readable grouping.
 * Returns `null` if the input is invalid.
 *
 * @example
 * formatPhone('081234567890') // '+62 812-3456-7890'
 * formatPhone('+6281234567890', { format: 'local' }) // '0812-3456-7890'
 */
export function formatPhone(
  input: string,
  options: FormatPhoneOptions = {},
): string | null {
  const local = parseToLocal(input);
  if (!local) {
    return null;
  }

  const { format = 'international', separator = '-' } = options;
  const national = local.slice(1);

  switch (format) {
    case 'e164':
      return `+62${national}`;
    case 'whatsapp':
      return `62${national}`;
    case 'local':
      return `0${groupSubscriberDigits(national, separator)}`;
    case 'international':
      return `+62 ${groupSubscriberDigits(national, separator)}`;
  }
}

/**
 * Detects the Indonesian mobile carrier from a phone number's 4-digit prefix.
 * Note: Number portability or virtual operators sharing host prefixes are mapped to the
 * primary prefix assignee. Returns `null` if the number is invalid or prefix is unknown.
 *
 * @example
 * detectCarrier('+62 812-3456-7890') // 'Telkomsel'
 * detectCarrier('0878-1234-5678') // 'XL'
 */
export function detectCarrier(input: string): IndonesianCarrier | null {
  const local = parseToLocal(input);
  if (!local) {
    return null;
  }

  const prefix = local.slice(0, 4);
  return CARRIER_PREFIXES[prefix] ?? null;
}

/**
 * Generates a `https://wa.me/...` click-to-chat URL for a valid Indonesian mobile number.
 * Returns `null` if the phone number is invalid.
 *
 * @example
 * toWhatsAppUrl('0812-3456-7890', 'Halo!') // 'https://wa.me/6281234567890?text=Halo!'
 */
export function toWhatsAppUrl(input: string, message?: string): string | null {
  const wa = normalizePhone(input, 'whatsapp');
  if (!wa) {
    return null;
  }

  if (message !== undefined && message.length > 0) {
    return `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${wa}`;
}
