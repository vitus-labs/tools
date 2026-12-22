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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/favicon-dark.svg">
    <img alt="@vitus-labs/tools-favicon" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/favicon-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-favicon

CLI tool for generating multi-platform favicons from a source image.

Powered by [favicons](https://github.com/itgalaxy/favicons).

## Installation

```bash
bun add -d @vitus-labs/tools-favicon
```

## Usage

Add to your `package.json`:

```json
{
  "scripts": {
    "favicon": "vl_favicon"
  }
}
```

## Configuration

Configure via `vl-tools.config.mjs` (key: `favicon`):

```js
export default {
  favicon: {
    background: '#fff',
    theme_color: '#fff',
    icons: [
      {
        input: 'src/assets/logo.png',
        output: 'public/icons',
        path: '/icons',
      },
    ],
  },
}
```

### Options

| Option | Default | Description |
|---|---|---|
| `background` | `#fff` | Background color for icons |
| `theme_color` | `#fff` | Theme color for manifests |
| `display` | `standalone` | PWA display mode |
| `orientation` | `any` | Screen orientation |
| `lang` | `en-US` | Language tag |
| `start_url` | `/?homescreen=1` | PWA start URL |
| `path` | `/` | Base public URL path of the generated files |
| `icons` | `[]` | Array of `{ input, output, path }` entries (`input`/`output` relative to cwd or absolute; `path` is appended to the base `path`). Output directories are created if missing. |
| `platforms` | all supported platforms enabled | Per-platform toggles passed to `favicons` as its `icons` option, e.g. `{ appleStartup: false }` |

> `icons` used to hold the platform toggles object; that shape is still
> accepted but deprecated - move it to `platforms`.

### Generated platforms

Android, Apple icon, Apple startup, Favicons, Windows, Yandex.

These are the built-in `platforms` defaults (all enabled). `favicons` v7 no longer has Opera Coast or Firefox OS platforms, so `coast` / `firefox` are not in the defaults; if your config still enables them they are dropped with a warning instead of failing the run (`favicons` itself would throw `Unsupported platform coast`).

## Programmatic API

```ts
import { generateFavicons } from '@vitus-labs/tools-favicon'

await generateFavicons()
```

## License

MIT
