import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'unit',
    environment: 'node',
    include: ['src/**/*.unit.test.ts', 'scripts/**/*.unit.test.mjs'],
    passWithNoTests: false,
    testTimeout: 10_000,
  },
});
