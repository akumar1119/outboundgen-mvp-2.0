import js from '@eslint/js'

export default [
  { ignores: ['dist', 'build', 'node_modules', '.history', 'logs', '.bmad-core'] },
  // Simple browser environment for React app
  {
    files: ['src/**/*.{js,jsx,ts,tsx}', 'public/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        React: 'readonly',
        console: 'readonly',
        localStorage: 'readonly',
        fetch: 'readonly',
        window: 'readonly',
        document: 'readonly',
        useEffect: 'readonly',
        useState: 'readonly',
        useCallback: 'readonly',
        useMemo: 'readonly',
        useRef: 'readonly',
      },
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': 'warn',
    },
  },
]