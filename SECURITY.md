# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.2.x   | :white_check_mark: |
| < 0.2.0 | :x:                |

## Scope & PII Handling Guarantees

`nusakit` processes sensitive Indonesian identifier formats (such as 16-digit NIK, 15/16-digit NPWP, 22-digit NITKU, and mobile phone numbers) **100% offline and deterministically**:

- **Zero runtime dependencies** — minimizes supply-chain exposure (`dependencies: {}`).
- **Zero network activity** — `nusakit` never transmits, caches, or logs inputs externally.
- **Masking utilities built in** — `maskNik`, `maskNpwp`, and `maskNitku` are provided so applications can safely redact identifiers before rendering UI or writing application logs.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities (such as ReDoS vectors or prototype/parsing bypasses) via public GitHub issues.

Instead, use GitHub's **Report a vulnerability** button under the [Security Advisories](https://github.com/merkavva/nusakit/security/advisories/new) tab of this repository. You can expect an initial acknowledgment within 72 hours.
