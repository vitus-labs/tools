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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/rollup-dark.svg">
    <img alt="@vitus-labs/tools-rollup" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/rollup-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-rollup

[Rollup](https://rollupjs.org)-powered build tool for TypeScript libraries.

Supports multi-platform, multi-format builds with TypeScript declaration bundling via Microsoft API Extractor.

## Installation

```bash
bun add -d @vitus-labs/tools-rollup
```

**Peer dependency:** `typescript` 5.x or 6.x. The TypeScript plugins this package
uses (`rollup-plugin-typescript2`, `ts-patch`) rely on the classic TypeScript
JavaScript API, which TypeScript 7 does not ship. For TypeScript 7 use
[`@vitus-labs/tools-rolldown`](../rolldown), which generates declarations with `tsgo`.

## Usage

Add to your `package.json`:

```json
{
  "scripts": {
    "build": "vl_build",
    "dev": "vl_build-watch"
  }
}
```

## How it works

The build tool reads your `package.json` to determine what output bundles to produce:

| `package.json` field | Format | Platform |
|---|---|---|
| `exports.import` | ESM | universal |
| `exports.require` | CJS | universal |
| `main` | CJS (ESM when `"type": "module"`) | universal |
| `module` | ESM | universal |
| `browser` | same as source | browser |
| `react-native` | ESM | native |
| `umd:main` | UMD | — |
| `unpkg` | UMD (minified) | — |

`exports` is only read when the package has `"type": "module"`; otherwise only the top-level fields (`main`, `module`, …) produce bundles. Only the root entry is built — with a subpath map, that is `exports["."]`.

TypeScript declarations are bundled into a single `.d.ts` file using API Extractor when `exports.types` (or `types`/`typings`) is set.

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
    "types": ["@vitus-labs/tools-rollup/global"]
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
    globals: {
      React: 'react',
      ReactDOM: 'react-dom',
    },
  },
}
```

`globals` is written **`{ GlobalName: 'module-id' }`** — the map is inverted (`swapGlobals`) before it is handed to Rollup's `output.globals`, which expects `{ 'module-id': 'GlobalName' }`.

ESM vs CommonJS output is derived from `package.json` (`"type": "module"`), not from config.

## License

MIT
