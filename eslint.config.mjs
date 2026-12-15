import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['**/dist/**', '**/build/**', 'context/**', 'coverage/**', 'apps/web/public/**'] },
  js.configs.recommended,
  {
    files: ['apps/api/**/*.js', 'shared/**/*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['apps/web/src/**/*.{js,jsx}'],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, __MISSION_ISSUES__: 'readonly', __HERO_OPTIONS__: 'readonly' },
    },
  },
];
