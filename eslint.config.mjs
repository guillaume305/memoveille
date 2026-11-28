import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    'dist/**',
    '.astro/**',
    '.test-dist/**',
    '.husky/_/**',
    'playwright-report/**',
    'test-results/**',
    'quality-results/**',
    'storybook-static/**',
  ]),
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    // Astro's extracted scripts are virtual files outside the TypeScript project.
    ignores: ['**/*.astro/**'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['**/*.astro', '**/*.astro/*.{js,ts}'],
    extends: [tseslint.configs.recommended],
  },
  ...astro.configs.recommended,
  {
    files: ['**/*.astro'],
    languageOptions: {
      globals: globals.node,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ['*.{js,mjs,cjs,ts}', 'scripts/**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{js,ts}', 'tests/**/*.ts'],
    languageOptions: { globals: globals.browser },
  },
  // Formatting belongs to Prettier; keep this configuration last.
  prettier,
);
