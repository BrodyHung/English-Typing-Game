import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import globals from 'globals'
export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-irregular-whitespace': ['error', { skipJSXText: true }] },
  },
]
