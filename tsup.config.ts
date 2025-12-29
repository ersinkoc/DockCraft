import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/cli/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'es2022',
  minify: false,
  splitting: false,
  shims: true,
  esbuildOptions(options) {
    options.banner = {
      js: `/**
       * @oxog/dockcraft - Zero-Dependency NPM Package
       * GitHub: https://github.com/ersinkoc/dockcraft
       * License: MIT
       */`,
    };
  },
});
