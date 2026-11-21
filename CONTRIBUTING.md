# Contributing to nusakit

Thank you for your interest in contributing to `nusakit`!

## Development Setup

```bash
git clone https://github.com/merkavva/nusakit.git
cd nusakit
npm install
npm run typecheck
npm test
```

## Guidelines

1. **Zero runtime dependencies:** Do not add packages to `dependencies` in `package.json`.
2. **TypeScript strictness:** Keep `npm run typecheck` passing with zero errors.
3. **Dual ESM/CJS compatibility:** Use `.js` extensions on relative TypeScript imports in `src/` and verify `tests/exports.test.mjs` passes.
4. **Tests required:** Every bug fix or new utility should include unit tests in `tests/*.test.mjs`.
5. **Privacy:** Never include real personal NIKs, NPWPs, or private phone numbers in tests or documentation—always use synthetic examples.

## Pull Request Checklist

- [ ] `npm run typecheck` passes
- [ ] `npm test` passes (all ESM, CJS, and unit tests)
- [ ] JSDoc and `README.md` updated if public APIs changed
