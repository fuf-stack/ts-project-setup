import { expect, it } from 'vitest';

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ESLint, Linter } from 'eslint';
import { format, resolveConfig } from 'prettier';

import {
  errorMessages,
  errorSnapshotPath,
  lintFixture,
  snapshotPath,
} from './helper';

const here = dirname(fileURLToPath(import.meta.url));
const config = 'structure.config.mjs';
const eslint = new ESLint({
  overrideConfigFile: join(here, 'configs', config),
});

const configFor = async (filePath: string) => {
  const resolved = await eslint.calculateConfigForFile(filePath);
  if (!resolved?.rules) {
    throw new Error(`No ESLint configuration for ${filePath}`);
  }
  return { plugins: resolved.plugins, rules: resolved.rules };
};

it('separates declarations and tests while preserving related constants', async () => {
  const fixture = 'structure.test.ts';
  const filePath = join(here, 'fixtures', fixture);
  const { fixedContent, results } = await lintFixture(fixture, config);
  await expect(fixedContent).toMatchFileSnapshot(snapshotPath(fixture));
  await expect(errorMessages(results)).toMatchFileSnapshot(
    errorSnapshotPath(fixture),
  );
  expect(results[0].messages.every(({ severity }) => severity === 2)).toBe(
    true,
  );
  const formatted = await format(fixedContent, {
    ...(await resolveConfig(filePath)),
    filepath: filePath,
  });
  expect(formatted).toBe(fixedContent);
  const [again] = await eslint.lintText(formatted, { filePath });
  expect(again.messages).toEqual([]);
});

it.each([
  'export default function render() { return 1; }',
  'export default interface Size { width: number; }',
])('requires spacing before %s', async (declaration) => {
  const [result] = await eslint.lintText(
    `export function first() { return 1; }\n${declaration}\n`,
    { filePath: join(here, 'fixtures/structure.test.ts') },
  );
  expect(result.messages).toContainEqual(
    expect.objectContaining({
      line: 2,
      ruleId: '@stylistic/padding-line-between-statements',
      severity: 2,
    }),
  );
});

it('keeps strict documentation, cycle detection and hook padding enabled', async () => {
  const { rules } = await configFor(join(here, 'fixtures/structure.test.ts'));
  expect(rules['import-x/no-cycle'][0]).toBe(2);
  expect(rules['jsdoc/require-description'][0]).toBe(2);
  expect(rules['vitest/padding-around-before-each-blocks'][0]).toBe(2);
});

// Virtual paths have no TypeScript project. Use the effective filename rule
// with an empty program so each case exercises the preset's glob selection.
it.each([
  ['src/widgets/ProgressBar/ProgressBar.tsx', []],
  ['src/cacheKey.ts', []],
  ['src/env.d.ts', []],
  ['src/main.tsx', []],
  ['src/router.tsx', []],
  ['src/bad-name/src/main.tsx', ['folder', 'file']],
  ['src/widgets/main.tsx', ['file']],
  ['src/widgets/router.tsx', ['file']],
  ['kebab-package/src/cacheKey.ts', []],
  ['src/useRange.test.tsx', []],
  ['src/ProgressBar.test.ts', []],
  ['src/client.smoke.test.ts', []],
  ['src/test-runner.config.ts', []],
  ['src/__generated__/query-data.ts', []],
  ['scripts/src/build-index.ts', []],
  ['test/render-app.tsx', []],
  ['src/cache-key.ts', ['file']],
  ['src\\cache-key.ts', ['file']],
  ['src/ui-kit\\bad-name.ts', ['folder', 'file']],
  ['src/CacheKey.ts', ['file']],
  ['src/bad-name.spec.tsx', ['file']],
  ['src/progressBar.tsx', ['file']],
  ['src/ui-kit/buttons/Save.tsx', ['folder']],
  ['src/ui_kit/bad-name.mts', ['folder', 'file']],
] as const)('checks the source path %s', async (filePath, expected) => {
  // Select the config with a portable glob path, then pass the virtual filename unchanged.
  const { plugins, rules } = await configFor(filePath.replaceAll('\\', '/'));
  const rule = 'fuf/source-name';
  const messages = rules[rule]
    ? new Linter().verify(
        '',
        {
          files: ['**/*.{ts,tsx,mts,cts}'],
          plugins: { fuf: plugins.fuf },
          rules: { [rule]: rules[rule] },
        },
        { filename: filePath },
      )
    : [];
  expect(messages.map(({ messageId }) => messageId)).toEqual(expected);
});
