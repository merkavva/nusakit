# nusakit

[![CI](https://github.com/merkavva/nusakit/actions/workflows/ci.yml/badge.svg)](https://github.com/merkavva/nusakit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/nusakit.svg)](https://www.npmjs.com/package/nusakit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](./package.json)

Zero-dependency TypeScript utilities for Indonesian data formats: mobile phone numbers, Rupiah & *terbilang*, DJP Coretax NPWP (15/16-digit) & NITKU (22-digit), offline NIK parsing, Bank Indonesia clearing codes, and deterministic `WIB`/`WITA`/`WIT` date formatting.

- **Zero runtime dependencies** — small, tree-shakeable (`sideEffects: false`)
- **Dual ESM & CommonJS** — supports `import` and `require`, with subpath exports (`nusakit/phone`, `nusakit/rupiah`, etc.)
- **TypeScript-first** — strict types and bundled `.d.ts` declarations
- **Deterministic & offline** — no network calls, no OS/ICU locale inconsistencies

## Installation

```bash
npm install nusakit
```

Requires Node.js `>=18.0.0` (or any modern browser/edge bundler).

## Quick Start

```ts
import {
  normalizePhone,
  detectCarrier,
  formatRupiah,
  terbilang,
  formatNpwp,
  toNitku,
  parseNik,
  getBankByCode,
  formatDateId,
} from 'nusakit';

normalizePhone('0812-3456-7890'); // '+6281234567890'
detectCarrier('+62 812-3456-7890'); // 'Telkomsel'

formatRupiah(1500000); // 'Rp 1.500.000'
terbilang(101000); // 'seratus satu ribu'

formatNpwp('012345678901234'); // '01.234.567.8-901.234'
toNitku('012345678901234'); // '0012345678901234000000' (Coretax 22-digit HQ NITKU)
parseNik('3174011508950001'); // { provinceName: 'DKI Jakarta', gender: 'male', ... }
getBankByCode('014'); // { code: '014', name: 'BCA', category: 'private', ... }
formatDateId('2026-11-21T16:30:00Z', { timezone: 'WITA', style: 'full', includeTime: true });
// 'Minggu, 22 November 2026, 00:30 WITA'
```

You can also import individual modules directly to keep bundles minimal:

```ts
import { formatRupiah, terbilang } from 'nusakit/rupiah';
import { parseNik } from 'nusakit/nik';
```

## Modules & API Summary

### 1. Phone Numbers (`nusakit/phone`)

Handles messy Indonesian mobile inputs (`08...`, `+62...`, `62...`, `(+62) 08...`, `8...`) with 10–13 local digits (excluding `080x` toll-free/service numbers).

| Function | Description | Example |
| --- | --- | --- |
| `isValidPhone(input)` | Checks valid Indonesian mobile format | `isValidPhone('+62 812-3456-7890')` -> `true` |
| `normalizePhone(input, format?)` | Converts to `'e164'`, `'local'`, `'whatsapp'`, or `'international'` | `normalizePhone('0812-3456-7890', 'whatsapp')` -> `'6281234567890'` |
| `formatPhone(input, options?)` | Formats with readable digit grouping | `formatPhone('081234567890')` -> `'+62 812-3456-7890'` |
| `detectCarrier(input)` | Identifies carrier (`Telkomsel`, `Indosat`, `Tri`, `XL`, `AXIS`, `Smartfren`) | `detectCarrier('087812345678')` -> `'XL'` |
| `toWhatsAppUrl(input, message?)` | Builds a `https://wa.me/...` link | `toWhatsAppUrl('081234567890', 'Halo!')` |

### 2. Rupiah & Terbilang (`nusakit/rupiah`)

| Function | Description | Example |
| --- | --- | --- |
| `formatRupiah(amount, options?)` | Formats `number`, `bigint`, or numeric string | `formatRupiah(-50000, { negativeFormat: 'parentheses' })` -> `'(Rp 50.000)'` |
| `parseRupiah(input)` | Parses formatted Rupiah string back to `number \| null` | `parseRupiah('Rp1.500.000,50')` -> `1500000.5` |
| `terbilang(amount, options?)` | Converts numbers up to *sekstiliun* into KBBI Indonesian words | `terbilang(1500.5, { currency: true })` -> `'seribu lima ratus rupiah lima puluh sen'` |

### 3. NPWP & DJP Coretax NITKU (`nusakit/npwp`)

Supports legacy 15-digit NPWP, 16-digit NPWP (PMK 112/PMK.03/2022), and 22-digit DJP Coretax NITKU (*Nomor Identitas Tempat Kegiatan Usaha* — PER-6/PJ/2024).

| Function | Description | Example |
| --- | --- | --- |
| `cleanNpwp(input)` | Strips valid separators (`.`, `-`, spaces) and rejects all-zeros | `cleanNpwp('01.234.567.8-901.234')` -> `'012345678901234'` |
| `isValidNpwp(input, version?)` | Validates `'15'`, `'16'`, or `'any'` NPWP format | `isValidNpwp('3174011508950001', '16')` -> `true` |
| `formatNpwp(input, options?)` | Formats 15-digit or 16-digit (`'spaced'` or `'dotted'`) | `formatNpwp('3174011508950001', { style: 'dotted' })` -> `'3174.0115.0895.0001'` |
| `convertNpwp15To16(input)` | Prepends `'0'` to a 15-digit corporate/non-resident NPWP | `convertNpwp15To16('012345678901234')` -> `'0012345678901234'` |
| `classifyNpwp16(input)` | Classifies 16-digit NPWP (`'corporate-or-nonresident'` vs `'individual-wni'`) | `classifyNpwp16('0012345678901234')` -> `'corporate-or-nonresident'` |
| `maskNpwp(input, maskChar?)` | Masks middle digits for safe UI display | `maskNpwp('3174011508950001')` -> `'3174 **** **** 0001'` |
| `toNitku(npwp, branchSequence?)` | Builds 22-digit Coretax NITKU (defaults to `'000000'` headquarters) | `toNitku('012345678901234', 1)` -> `'0012345678901234000001'` |
| `parseNitku(input)` | Extracts `npwp16`, `branchSequence`, `isHeadquarters`, and `taxpayerCategory` | `parseNitku('0012345678901234000000')` |
| `isValidNitku(input)` | Validates 22-digit NITKU with non-zero taxpayer root | `isValidNitku('3174 0115 0895 0001 - 000000')` -> `true` |
| `formatNitku(input, options?)` | Formats 22-digit NITKU (`'spaced'` or `'dotted'`) | `formatNitku('3174011508950001000000')` -> `'3174 0115 0895 0001 - 000000'` |
| `maskNitku(input, maskChar?)` | Masks middle taxpayer digits in 22-digit NITKU | `maskNitku('3174011508950001000000')` -> `'3174 **** **** 0001 - 000000'` |

> **DJP Note (PMK 112/PMK.03/2022):** Prepending `0` to a 15-digit NPWP applies to corporate (*Badan*) and non-resident taxpayers. Individual Indonesian citizens (*WNI*) use their 16-digit NIK as their NPWP.

### 4. NIK Parser (`nusakit/nik`)

Extracts region, gender, and birth date from a 16-digit Indonesian NIK across all **38 Kemendagri provinces** (including Papua splits `91`–`96`), checking calendar validity and leap years.

| Function / Constant | Description |
| --- | --- |
| `PROVINCE_CODES` | Readonly map of all 38 2-digit Kemendagri province codes |
| `parseNik(nik, options?)` | Extracts province, regency/district codes, gender, birth date, and sequence |
| `isValidNik(nik, options?)` | Structural validation of a 16-digit NIK |
| `maskNik(nik, maskChar?)` | Masks middle 8 digits (`'3174********0001'`) |

> **Privacy & Scope Notice:** `parseNik` and NPWP helpers perform **offline structural validation only**. They never send data to external servers and do **not** verify whether an ID exists in Dukcapil or DJP civil/tax registries. Avoid logging raw NIK or NPWP values in production telemetry.

### 5. Indonesian Dates (`nusakit/date`)

Deterministic date formatting across `WIB` (UTC+7), `WITA` (UTC+8), and `WIT` (UTC+9) without depending on runtime ICU/locale data.

| Function | Description | Example |
| --- | --- | --- |
| `formatDateId(input, options?)` | Formats date in `'full'`, `'long'`, `'medium'`, or `'short'` style | `formatDateId('2026-11-22T00:00:00Z', { timezone: 'WIB' })` -> `'22 November 2026'` |
| `formatRelativeId(input, baseDate?)` | Natural Indonesian relative timestamps | `formatRelativeId(yesterday, now)` -> `'kemarin'` |

### 6. Bank Indonesia Clearing Codes (`nusakit/bank`)

Offline directory and lookup helpers for 3-digit Bank Indonesia / BI-FAST / ATM Bersama interbank clearing codes across state-owned (*Himbara*), private, Sharia, digital, and regional (*BPD*) banks.

| Function / Constant | Description | Example |
| --- | --- | --- |
| `INDONESIAN_BANKS` | Readonly array of Indonesian banks with codes, legal names, categories, and app aliases | `INDONESIAN_BANKS.length` |
| `formatBankCode(code)` | Normalizes 1–3 digit input to zero-padded 3-digit string | `formatBankCode(14)` -> `'014'` |
| `getBankByCode(code)` | Returns bank metadata or `null` | `getBankByCode('451')` -> `{ name: 'BSI', ... }` |
| `isValidBankCode(code)` | Checks if code matches a known bank | `isValidBankCode('542')` -> `true` |
| `searchBanks(query, options?)` | Searches by code, name, consumer alias (`'blu'`, `'jenius'`, `'livin'`), or `category` | `searchBanks('blu')` |

## Roadmap

- Indonesian postal code (*kode pos*) & regency/city lookup table (subpath export)
- Virtual account prefix utilities per payment gateway
- Standard Indonesian national holiday (*SKB 3 Menteri*) & workday helper

## Contributing

Contributions, bug reports, and feature ideas are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## License

[MIT](./LICENSE)
