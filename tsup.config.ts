import { defineConfig } from 'tsup';

const banner = `/**
 * @oxog/dockcraft - Zero-Dependency NPM Package
 * GitHub: https://github.com/ersinkoc/DockCraft
 * License: MIT
 */`;

export default defineConfig([
  // Library: ESM + CJS with per-format declarations (index.d.ts / index.d.cts)
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: false,
    sourcemap: true,
    target: 'es2022',
    minify: false,
    splitting: false,
    banner: { js: banner },
  },
  // CLI executable: ESM only, starts with a shebang so the npm bin shim works
  {
    entry: { 'cli/index': 'src/cli/bin.ts' },
    format: ['esm'],
    dts: false,
    clean: false,
    sourcemap: true,
    target: 'es2022',
    minify: false,
    splitting: false,
    banner: { js: `#!/usr/bin/env node\n${banner}` },
  },
]);
