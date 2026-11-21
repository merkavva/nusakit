# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-11-22

### Added
- `nusakit/phone`: Indonesian mobile phone validation, normalization (`e164`, `local`, `international`, `whatsapp`), formatting, carrier detection (`Telkomsel`, `Indosat`, `Tri`, `XL`, `AXIS`, `Smartfren`), and `wa.me` link generator.
- `nusakit/rupiah`: `formatRupiah`, `parseRupiah`, and KBBI-compliant `terbilang` (supporting `BigInt`, decimals, currency *sen*, and casing options).
- `nusakit/npwp`: 15-digit and 16-digit NPWP cleaning, validation, formatting, `15 -> 16` conversion, and masking.
- `nusakit/nik`: Offline 16-digit Indonesian NIK parser and validator covering all 38 Kemendagri provinces (including `91`–`96` Papua provinces), gender extraction, leap-year calendar validation, and masking.
- `nusakit/date`: Deterministic Indonesian date formatting across `WIB`, `WITA`, and `WIT`, plus relative time helper (`formatRelativeId`).
