<!-- LOGO:BEGIN -->
<div align="center">
  <a href="https://vitus-labs.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/vitus-labs-mark-dark.svg">
      <img alt="vitus·labs" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/vitus-labs-mark-light.svg" height="64">
    </picture>
  </a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/vitest-dark.svg">
    <img alt="@vitus-labs/tools-vitest" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/vitest-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-vitest

Shared [Vitest](https://vitest.dev) configuration for consistent testing across projects.

## Installation

```bash
bun add -d @vitus-labs/tools-vitest
```

**Peer dependencies:** `vitest >= 4`, `vite ^6 || ^7 || ^8`, and optionally `@vitest/coverage-v8 >= 4` (for coverage)

## Usage

Create a `vitest.config.ts` in your package:

```ts
import { createVitestConfig } from '@vitus-labs/tools-vitest'

export default createVitestConfig()
```

### Options

Pass an options object to customize the config:

```ts
import { createVitestConfig } from '@vitus-labs/tools-vitest'

export default createVitestConfig({
  environment: 'jsdom',
  css: true,
  setupFiles: ['@testing-library/jest-dom/vitest'],
  aliases: { '~/': 'src/' },
  plugins: [myVitePlugin()],
  testTimeout: 10000,
  pool: 'forks',
  include: ['tests/**/*.test.ts'],
  exclude: ['tests/e2e/**'],
  coverageExclude: ['src/storybook/**'],
  coverageThresholds: { statements: 80, branches: 80 },
})
```

Coverage uses the `v8` provider, so install the optional peer `@vitest/coverage-v8` (`>=4`) to run with `--coverage`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `environment` | `string` | `'node'` | Test environment (`'node'`, `'jsdom'`, `'happy-dom'`, etc.) |
| `root` | `string` | project root | Directory relative `aliases` targets resolve against (defaults to the Vite/Vitest project root, then `process.cwd()`) |
| `css` | `boolean` | `false` | Process CSS imports. When off, CSS files become empty strings and CSS modules use non-scoped class names |
| `setupFiles` | `string[]` | — | Setup files to run before each test |
| `aliases` | `Record<string, string>` | — | Path aliases (e.g. `{ '~/': 'src/' }`) |
| `plugins` | `PluginOption[]` | — | Vite plugins |
| `testTimeout` | `number` | `5000` | Test timeout in milliseconds |
| `pool` | `'threads' \| 'forks' \| 'vmThreads' \| 'vmForks'` | `'forks'` | Worker pool (Vitest's default is used when omitted) |
| `include` | `string[]` | — | Extra glob patterns for test discovery |
| `exclude` | `string[]` | — | Extra glob patterns to exclude from tests |
| `coverageExclude` | `string[]` | — | Extra glob patterns to exclude from coverage |
| `coverageInclude` | `string[]` | — | Extra glob patterns to include in coverage (appended to `src/**/*.ts(x)`) |
| `coverageThresholds` | `CoverageThresholds` | 90% all | Override default thresholds |

You can also pass a string array as shorthand for `coverageExclude`:

```ts
export default createVitestConfig(['src/storybook/**', 'src/bin/**'])
```

## What's included

- **Environment:** Node.js (configurable)
- **Globals:** enabled (`describe`, `it`, `expect` available without imports)
- **Mock reset:** automatic between tests
- **Test files:** `src/**/*.test.ts`, `src/**/*.test.tsx`
- **Coverage provider:** V8
- **Coverage thresholds:** 90% statements, branches, functions, and lines
- **Coverage excludes:** test files (`src/**/*.test.ts(x)`), **every** `src/**/index.ts` file (not just re-export barrels — logic in an `index.ts` is not measured; `index.tsx` is), and `src/bin/**`. Exported as `DEFAULT_COVERAGE_EXCLUDE`

## Monorepo setup

For monorepos, create a root `vitest.config.ts` that lists each package as a
[project](https://vitest.dev/guide/projects) (the `vitest.workspace.ts` file
and `defineWorkspace` were removed in Vitest 4):

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['packages/*'],
  },
})
```

Each package references the shared config via its own `vitest.config.ts`.
Note that coverage options are only read from the root config when running
from the monorepo root.

## License

MIT
