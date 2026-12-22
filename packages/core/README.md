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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/core-dark.svg">
    <img alt="@vitus-labs/tools-core" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/core-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-core

Shared utilities for config loading, package metadata, and file discovery.

This is the foundation package used by all other `@vitus-labs/tools-*` packages.

## Installation

```bash
bun add @vitus-labs/tools-core
```

## API

### `defineConfig(config)`

Identity helper for typed config files:

```js
// vl-tools.config.mjs
import { defineConfig } from '@vitus-labs/tools-core'

export default defineConfig({
  build: { sourceDir: 'src', outputDir: 'lib' },
  stories: { framework: 'next' },
})
```

### `PKG`

Parsed `package.json` of the consuming project, augmented with:

- `bundleName` — camelCase package name (e.g. `@my-org/my-lib` → `myOrgMyLib`)
- `externalDependencies` — merged `dependencies` + `peerDependencies` + `optionalDependencies` keys, each passed through `expandExternal()` (so the entries are `RegExp`s that also match deep imports)

### `VL_CONFIG`

Loaded config from `vl-tools.config.mjs`. Returns a function to access config sections:

```ts
const buildConfig = VL_CONFIG('build')
buildConfig.get('sourceDir', 'src') // read with default
buildConfig.merge({ outputDir: 'dist' }).config // deep-merge defaults
```

`merge(defaults)` deep-merges the argument **underneath** the loaded section: values from `vl-tools.config.mjs` win, and the argument only fills in keys the user did not set (an explicit `undefined` never overrides a default). Arrays are replaced, not concatenated. It returns a new accessor; read the merged object via `.config`.

Config files cascade: root configs load first, closest package config overrides.

### `TS_CONFIG`

Parsed `tsconfig.json` of the consuming project.

### `findFile(filename)`

Walks up the directory tree from `cwd` to find a file by name.

### `loadFileToJSON(filename)`

Finds and parses a JSON file from the directory tree.

### `loadConfigParam(filename)`

Returns a function `(key, defaultValue)` to read dot-path keys from a JSON config file.

### `swapGlobals(globals)`

Inverts key/value pairs — used to convert rollup `globals` format.

### `expandExternal(id)`

Turns a bare package name into a `RegExp` that matches the package and any of its deep imports (`echarts` → `/^echarts(\/|$)/`, matching `echarts/core`). `RegExp` inputs are returned unchanged. Used to build `PKG.externalDependencies`.

### `filesize(options?)`

Rollup/rolldown-compatible plugin (`name: 'vl-filesize'`) that logs the raw and gzip size of every emitted chunk in `generateBundle`. Sizes are measured on the bytes actually emitted (no extra minification pass); assets are skipped.

```ts
import { filesize } from '@vitus-labs/tools-core'

filesize({
  name: (text) => text, // style the file name
  value: (text) => text, // style the size column
  log: console.log, // sink for each line
})
```

### `style(...formats)`

Returns a function that styles terminal text with `node:util` `styleText`, e.g. `style('bold', 'red')('Build failed')`. Text stays plain when stdout is not a terminal or `NO_COLOR` is set; `FORCE_COLOR`, or else `--color` / `--no-color` on the command line, overrides the detection.

## Note

`PKG`, `VL_CONFIG`, and `TS_CONFIG` are computed at module load time using top-level `await`. Importing this package has side effects (reads `package.json`, `tsconfig.json`, and `vl-tools.config.mjs` from `cwd`).

## License

MIT
