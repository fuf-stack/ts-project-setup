# @fuf-stack/eslint-config-fuf

Opinionated Fröhlich ∧ Frei ESLint + Prettier configuration for JavaScript/TypeScript projects, with optional React, Storybook, Vitest and Tailwind CSS integrations.

- **Base**: Airbnb Extended (recommended, flat) + ESLint recommended + Prettier + Fröhlich ∧ Frei defaults
- **TypeScript**: `@typescript-eslint` with sensible rules and type-aware parsing via root `tsconfig.json`
- **React**: Airbnb React + Hooks, JSX runtime, Storybook overrides
- **JSDoc Strict**: Opt-in descriptions for TypeScript interface members
- **Vitest**: `plugin:vitest/recommended` for test files
- **Prettier**: Import sorting, optional Tailwind class sorting, and optional Astro/PHP support

## Install

Choose a package manager.

```bash
# pnpm
pnpm add -D @fuf-stack/eslint-config-fuf

# npm
npm i -D @fuf-stack/eslint-config-fuf

# yarn
yarn add -D @fuf-stack/eslint-config-fuf
```

This package bundles the required peer tooling (eslint, prettier, plugins) so you do not need to install them separately.

Migrating to v1.0.0 (ESLint 9 flat config)? See MIGRATION.md in this package.

## Usage

Create an ESLint config that extends one of the provided entry points.

### Base (Node/JS/TS) — Flat config (ESLint 9)

```js
// eslint.config.mjs
import path from 'node:path';

import { includeIgnoreFile } from '@eslint/compat';

import base from '@fuf-stack/eslint-config-fuf/base';

const gitignorePath = path.resolve('.', '.gitignore');

export default [includeIgnoreFile(gitignorePath), ...base];
```

### React (JS/TS + React + Storybook overrides) — Flat config (ESLint 9)

```js
// eslint.config.mjs
import path from 'node:path';

import { includeIgnoreFile } from '@eslint/compat';

import react from '@fuf-stack/eslint-config-fuf/react';

const gitignorePath = path.resolve('.', '.gitignore');

export default [includeIgnoreFile(gitignorePath), ...react];
```

### Vitest (test files only)

If you want Vitest rules for test files, add the vitest config after your base/react config:

```js
// eslint.config.mjs
import path from 'node:path';

import { includeIgnoreFile } from '@eslint/compat';

import react from '@fuf-stack/eslint-config-fuf/react';
import vitest from '@fuf-stack/eslint-config-fuf/vitest';

const gitignorePath = path.resolve('.', '.gitignore');

export default [includeIgnoreFile(gitignorePath), ...react, ...vitest];
```

Notes:

- Type-aware linting uses your root `tsconfig.json`. Add any extra files (e.g. Vitest configs) to `include` there and do not use a separate `tsconfig.eslint.json`.

Example root `tsconfig.json` additions:

```json
{
  "extends": "@fuf-stack/typescript-config/base.json",
  "include": ["src", "test", "vitest.config.mts", "vitest.workspace.ts"]
}
```

### Opt-in structure and spacing

Append `structure` after `base` or `react`, which supplies the parser,
`import-x` and `@stylistic`. Place it after `vitest` when using both so
test spacing is an error. Strict interface documentation stays opt-in.

```js
import base from '@fuf-stack/eslint-config-fuf/base';
import structure from '@fuf-stack/eslint-config-fuf/structure';
import vitest from '@fuf-stack/eslint-config-fuf/vitest';

export default [
  ...base,
  ...vitest,
  ...structure,
  // Keep file-based route names while retaining spacing and cycle checks.
  { files: ['src/routes/**'], rules: { 'fuf/source-name': 'off' } },
];
```

- Under `src/`, use PascalCase for `.tsx`, camelCase for `.ts`, `.mts`
  and `.cts`, and either for folders. Names start with an ASCII letter
  and contain only letters and digits. Only `src/main.tsx` and
  `src/router.tsx` get lowercase entry point exceptions.
- Declaration files use the stem before `.d`. Tests with `.test`, `.spec`
  or a preceding `.smoke` use either case because their JSX needs can
  differ from the source. The rule checks spelling only. Review whether
  the name matches the export and whether the test is colocated.
- The naming check skips `*.config.*`, `scripts/` and `__generated__/`.
  It never renames files. Use a later override for other tool-owned paths.
- For JS and TS, `import-x/no-cycle` reports resolvable import cycles.
  Separate adjacent interfaces, functions and direct arrow constants
  with a blank line. Plain constants, including related calculations and
  state hooks, keep their grouping. Review independent value blocks by hand.
- In test and spec files, separate sibling tests, suites and lifecycle hooks.
  Padding fixes are available with ESLint’s `--fix`.

## What’s inside

- `base` composes: Airbnb base via `eslint-config-airbnb-extended` + Fröhlich ∧ Frei base/ts rules ([docs](https://github.com/NishargShah/eslint-config-airbnb-extended))
- `react` composes: Airbnb react + hooks via `eslint-config-airbnb-extended` + jsx-runtime + Fröhlich ∧ Frei base/react/ts rules; Storybook overrides for `*.stories.ts(x)`
- `vitest` extends: `plugin:vitest/recommended` for `*.spec.*` / `*.test.*` files of every JS/TS extension (`js`, `mjs`, `cjs`, `jsx`, `ts`, `mts`, `cts`, `tsx`) and relaxes `import/no-extraneous-dependencies` in tests and in `vitest.config.*` / `vitest.workspace.*`
- Fröhlich ∧ Frei rules include:
  - Allow leading underscore for intentionally unused vars
  - Enforce arrow-function components; default props via function default args
  - Consistent type-only imports; import extensions off for ts/tsx/js/jsx (`import-x`)
  - Interface members sort alphabetically within blank-line groups
  - Prettier formatting as the single source of truth

## TypeScript interface members

Both `base` and `react` use `perfectionist/sort-interfaces` to sort members
alphabetically, ignoring case. Optional and required members sort together.
Blank lines separate groups: members sort within each group and never move across
those boundaries. Comments stay attached to their members; comments alone do not
create a new group. `eslint --fix` applies ordering changes and preserves group
spacing. Documentation is optional.

```ts
interface RequestOptions {
  retry?: boolean;
  timeout: number;

  onError?: (error: Error) => void;
  onSuccess?: () => void;
}
```

Existing overload adjacency checks remain enabled for interfaces, functions and
classes. Projects can customize sorting by overriding `perfectionist/sort-interfaces`
after the shared config.

### Opt-in JSDoc Strict

Add `jsdoc-strict` after `base` or `react` to require descriptions on every
TypeScript interface property, method and index signature in `.ts` and `.tsx` files:

```js
// eslint.config.mjs
import base from '@fuf-stack/eslint-config-fuf/base';
import jsdocStrict from '@fuf-stack/eslint-config-fuf/jsdoc-strict';

export default [...base, ...jsdocStrict];
```

This additive preset uses the TypeScript parser provided by `base` or `react`.
`jsdoc/require-jsdoc` requires a `/** ... */` comment, and
`jsdoc/require-description` requires description text. Ordinary `//` comments,
empty docblocks and tags without descriptions (for example, `/** @deprecated */`)
do not satisfy these rules. Autofix does not insert empty documentation placeholders.

```ts
interface RequestOptions {
  /** Whether failed requests should be retried automatically. */
  retry?: boolean;
  /** Maximum time in milliseconds before cancellation. */
  timeout: number;
}
```

This preset covers interface members only; it does not require documentation on
functions, object type aliases, call signatures or construct signatures. It adds
no sorting or spacing rules of its own.

## Prettier configuration helper

This package also exports a small helper to generate a Prettier config with import sorting and optional plugins (Astro, PHP, Tailwind).

Create `prettier.config.mjs` and call the factory (ESM):

```js
// prettier.config.mjs
import createConfig from '@fuf-stack/eslint-config-fuf/prettier';

export default createConfig({
  // Enable Astro support
  enableAstro: false,
  // Enable PHP support
  enablePhp: false,
  // Absolute path to your Tailwind config to enable Tailwind class sorting
  // e.g. './tailwind.config.ts' or './tailwind.config.js'
  tailwindConfig: undefined,
  // Additional function names that contain Tailwind classes (besides classNames, cn, tv)
  tailwindAdditionalFunctions: [],
  // If using a monorepo, group internal packages (e.g. "@acme/") as a separate block in import order
  workspacePackagePrefix: undefined,
});
```

Highlights:

- Import sorting powered by `@ianvs/prettier-plugin-sort-imports` with opinionated groups (types, vitest, builtins, react, third-party, monorepo packages, `src/**`, relative, assets)
- Optional Tailwind class sorting via `prettier-plugin-tailwindcss` (plugin must be last)
- Optional `prettier-plugin-astro` and `@prettier/plugin-php`
- Markdown note: with Prettier `3.9+`, valid Setext headings (`Title` + `===`) are preserved instead of auto-converted to ATX (`# Title`)

## Scripts

Typical scripts:

```json
{
  "lint": "eslint .",
  "lint:fix": "eslint . --fix",
  "format": "prettier . --write"
}
```

### License

MIT
