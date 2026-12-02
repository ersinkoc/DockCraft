import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: ['node_modules', 'dist', 'examples', 'website'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      // bin.ts only calls main();
      // the plugins/ports index files are pure re-exports
      exclude: [
        'src/**/*.test.ts',
        'src/cli/bin.ts',
        'src/plugins/index.ts',
        'src/ports/index.ts',
        'scripts/**',
      ],
      thresholds: {
        lines: 99,
        functions: 99,
        branches: 93,
        statements: 99,
      },
    },
  },
});
