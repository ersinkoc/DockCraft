import { oxogConfig } from './eslint.base.mjs';

export default [
  ...oxogConfig(),
  {
    // Repo policy kept from the 1.x config: no non-null assertions in library code.
    files: ['src/**/*.ts'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'error' },
  },
];
