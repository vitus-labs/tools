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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/rolldown-dark.svg">
    <img alt="@vitus-labs/tools-rolldown" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/rolldown-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-rolldown

[Rolldown](https://rolldown.rs)-powered build tool for TypeScript libraries.

A fast, Rust-based alternative to `@vitus-labs/tools-rollup`.

## Installation

```bash
bun add -d @vitus-labs/tools-rolldown
```

## Usage

Add to your `package.json`:

```json
{
  "scripts": {
    "build": "vl_rolldown_build",
    "dev": "vl_rolldown_build-watch"
  }
}
```

## How it works

The build tool reads your `package.json` to determine what output bundles to produce:

| `package.json` field | Format | Platform |
|---|---|---|
| `exports.import` | ESM | universal |
| `exports.require` | CJS | universal |
| `exports.node` | ESM | node |
| `exports.default` (only when there is no `import`) | ESM | universal |
| `main` | CJS (ESM when `"type": "module"`) | universal |
| `module` | ESM | universal |
| `browser` | same as source | browser |
| `react-native` | ESM | native |
| `umd:main` | UMD | — |
| `unpkg` | UMD (minified) | — |

`exports` is only read when the package has `"type": "module"`; otherwise only the top-level fields (`main`, `module`, …) produce bundles.

#### Subpath exports

`exports` may use subpath keys. Each subpath is built from a source entry found by convention — `"."` → `src/index.*`, `"./devtools"` → `src/devtools` — and its conditions (`import`, `require`, `node`, `default`, including nested `{ types, default }` objects) map to bundles as in the table above. A plain string value is built as ESM only if it ends in `.js`/`.mjs` (passthroughs like `"./package.json"` are skipped), and wildcard subpaths (`"./features/*"`) are skipped with a warning.

```json
{
  "type": "module",
  "exports": {
    ".": { "types": "./lib/index.d.ts", "import": "./lib/index.js" },
    "./devtools": { "types": "./lib/devtools.d.ts", "import": "./lib/devtools.js" }
  }
}
```

TypeScript declarations are generated automatically when `exports.types` (or `types`/`typings`) is set — and, with subpath exports, for every subpath that has a `types` condition (top-level or nested under `import`).

### Platform globals

These constants are injected at build time based on the output platform:

| Constant | Description |
|---|---|
| `__VERSION__` | Package version from `package.json` |
| `__BROWSER__` | `true` for browser builds |
| `__NODE__` | `true` for node builds |
| `__WEB__` | `true` for node + browser + universal |
| `__NATIVE__` | `true` for React Native builds |
| `__CLIENT__` | `true` for browser + native |

Add type declarations to your project:

```json
{
  "compilerOptions": {
    "types": ["@vitus-labs/tools-rolldown/global"]
  }
}
```

## Configuration

Configure via `vl-tools.config.mjs` (key: `build`):

```js
export default {
  build: {
    sourceDir: 'src',
    outputDir: 'lib',
    typescript: true,
    replaceGlobals: true,
    external: ['react/jsx-runtime'],
    sourcemap: true,
    filesize: true,
    visualise: {
      template: 'network',
      gzipSize: true,
      outputDir: 'analysis',
    },
    globals: {
      React: 'react',
      ReactDOM: 'react-dom',
    },
  },
}
```

| Option | Type | Default | Description |
|---|---|---|---|
| `sourcemap` | `boolean \| 'inline' \| 'hidden'` | `true` | JS bundle sourcemap, passed to rolldown's `output.sourcemap` (declarations never get maps) |
| `filesize` | `boolean` | `true` | Log raw + gzip size of each emitted chunk |
| `visualise` | `object \| false` | `{ template: 'network', gzipSize: true, outputDir: 'analysis' }` | Write a [rollup-plugin-visualizer](https://github.com/btd/rollup-plugin-visualizer) report next to each bundle (`<outputDir>/<file>.html`); `false` disables it |
| `globals` | `Record<string, string>` | React, ReactDOM, styled-components | UMD/IIFE globals, written **`{ GlobalName: 'module-id' }`** — the map is inverted (`swapGlobals`) before it is handed to rolldown's `output.globals` |

### Advanced build options

For non-library builds (Chrome extensions, CLI tools, serverless functions, Electron), you can override the default package.json-driven pipeline:

```js
export default {
  build: {
    // Explicit entries — skips package.json field detection
    entries: [
      { input: 'src/background.ts', file: 'dist/background.js', format: 'iife', env: 'production' },
      { input: 'src/content.ts', file: 'dist/content.js', format: 'iife' },
      { input: 'src/popup.ts', file: 'dist/popup.js', format: 'es' },
    ],

    // Bundle all dependencies (no externals)
    bundleAll: true,

    // Copy static assets after build
    copyFiles: [
      { from: 'src/manifest.json', to: 'dist/manifest.json' },
      { from: 'src/popup.html', to: 'dist/popup.html' },
    ],

    // Inject text at top/bottom of output
    banner: '#!/usr/bin/env node',
    footer: '// Generated by @vitus-labs/tools-rolldown',

    // Resolve aliases
    alias: {
      '@': './src',
      'node:crypto': './src/polyfills/crypto.ts',
    },

    // Custom rolldown plugins (appended to built-in ones)
    plugins: [],

    // Disable declarations for non-library builds
    typescript: false,
  },
}
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entries` | `Array<{ input, file, format?, env?, platform? }>` | `undefined` | Explicit entry points (bypasses package.json detection) |
| `bundleAll` | `boolean` | `false` | Bundle all dependencies instead of externalizing |
| `copyFiles` | `Array<{ from, to }>` | `undefined` | Copy static files/directories after build |
| `banner` | `string` | `undefined` | Text injected at the top of each output file |
| `footer` | `string` | `undefined` | Text injected at the bottom of each output file |
| `alias` | `Record<string, string>` | `undefined` | Resolve aliases for import remapping |
| `plugins` | `RolldownPlugin[]` | `[]` | Custom plugins appended to built-in ones |

## License

MIT
