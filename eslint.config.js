import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Reglas de capas (01-arquitectura.md): domain <- application <- infrastructure / presentation
const layer = (dir, forbidden) => ({
  files: [`src/${dir}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: forbidden.map(({ group, message }) => ({ group, message })),
      },
    ],
  },
})

const noReact = {
  group: ['react', 'react-dom', 'react-dom/*', 'react-router', '@tanstack/*', 'react/*'],
  message: 'Esta capa no puede depender de React ni de librerías de UI.',
}
const noDomainExt = (n) => ({
  group: [`@/${n}`, `@/${n}/*`, `**/${n}/*`],
  message: `Esta capa no puede importar de ${n}.`,
})

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  // domain: no importa nada del proyecto ni de React
  layer('domain', [
    noReact,
    noDomainExt('application'),
    noDomainExt('infrastructure'),
    noDomainExt('presentation'),
    noDomainExt('app'),
  ]),
  // application: solo domain
  layer('application', [
    noReact,
    noDomainExt('infrastructure'),
    noDomainExt('presentation'),
    noDomainExt('app'),
  ]),
  // infrastructure: implementa ports; sin UI ni composition root
  layer('infrastructure', [noReact, noDomainExt('presentation'), noDomainExt('app')]),
  // presentation: usa ports vía useDeps(); nunca infrastructure
  layer('presentation', [noDomainExt('infrastructure')]),
)
