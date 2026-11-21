import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('dist/esm', { recursive: true });
mkdirSync('dist/cjs', { recursive: true });

writeFileSync('dist/esm/package.json', '{"type":"module"}\n', 'utf8');
writeFileSync('dist/cjs/package.json', '{"type":"commonjs"}\n', 'utf8');
