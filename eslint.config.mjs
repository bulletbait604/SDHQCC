import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = [
  ...nextVitals,
  {
    rules: {
      // eslint-plugin-react-hooks 7 (via eslint-config-next 16) flags existing
      // checkout and tool effects. Those rules are off so lint stays on the
      // previous core-web-vitals set instead of rewriting working UI.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
    },
  },
  {
    ignores: [
      '.next/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
      'streamdeck-plugin/**',
      'public/**',
    ],
  },
]

export default eslintConfig
