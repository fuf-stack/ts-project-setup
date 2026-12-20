import vitest from '@vitest/eslint-plugin';

import { testFiles } from './fuf/fuf-vitest.mjs';
import sourceName from './fuf/sourceName.mjs';

// A function starts a new block. Plain constants can belong to one calculation.
const declarations = [
  'interface',
  'function',
  {
    selector:
      'ExportNamedDeclaration[declaration.type="TSInterfaceDeclaration"]',
  },
  {
    selector: 'ExportNamedDeclaration[declaration.type="FunctionDeclaration"]',
  },
  {
    selector:
      'ExportDefaultDeclaration[declaration.type="TSInterfaceDeclaration"]',
  },
  {
    selector:
      'ExportDefaultDeclaration[declaration.type="FunctionDeclaration"]',
  },
  {
    selector:
      'VariableDeclaration[kind="const"][declarations.0.init.type="ArrowFunctionExpression"]',
  },
  {
    selector:
      'ExportNamedDeclaration[declaration.kind="const"][declaration.declarations.0.init.type="ArrowFunctionExpression"]',
  },
];

export default [
  {
    name: 'fuf/structure',
    files: ['**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}'],
    rules: {
      'import-x/no-cycle': 'error',
      '@stylistic/padding-line-between-statements': [
        'error',
        // Keep the base preset's directive groups.
        { blankLine: 'always', prev: 'directive', next: '*' },
        { blankLine: 'any', prev: 'directive', next: 'directive' },
        { blankLine: 'always', prev: declarations, next: declarations },
      ],
    },
  },
  {
    name: 'fuf/source-names',
    files: ['**/src/**/*.{ts,tsx,mts,cts}'],
    ignores: [
      '**/__generated__/**',
      '**/scripts/**',
      '**/*.config.{ts,tsx,mts,cts}',
    ],
    plugins: { fuf: { rules: { 'source-name': sourceName } } },
    rules: { 'fuf/source-name': 'error' },
  },
  {
    name: 'fuf/test-spacing',
    files: testFiles,
    plugins: { vitest },
    rules: {
      'vitest/padding-around-after-all-blocks': 'error',
      'vitest/padding-around-after-each-blocks': 'error',
      'vitest/padding-around-before-all-blocks': 'error',
      'vitest/padding-around-before-each-blocks': 'error',
      'vitest/padding-around-describe-blocks': 'error',
      'vitest/padding-around-test-blocks': 'error',
    },
  },
];
