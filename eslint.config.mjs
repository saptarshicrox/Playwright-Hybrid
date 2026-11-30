import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  // 1. Global ignores
  {
    ignores: ['node_modules', 'playwright-report', 'test-results', 'blob-report'],
  },

  // 2. Base + type-aware TypeScript rules
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error', // STANDARDS: no `any` without a comment
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },

  // 3. Playwright rules wherever Playwright APIs are used (specs AND page objects)
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**', 'src/**'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
    },
  },

  // 4. Specs only: locators live in page/component objects, never in specs
  {
    files: ['tests/**'],
    rules: {
      'playwright/no-raw-locators': 'error',
    },
  },

  // 5. src/ only: named exports only (STANDARDS: Code structure)
  {
    files: ['src/**'],
    rules: {
      'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true } }],
    },
  },

  // 6. Plain JS/MJS files are outside tsconfig, so turn off type-aware rules for them
  {
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    extends: [tseslint.configs.disableTypeChecked],
  },
);