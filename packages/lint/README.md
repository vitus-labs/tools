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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/lint-dark.svg">
    <img alt="@vitus-labs/tools-lint" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/lint-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-lint

Shared [Biome](https://biomejs.dev) configuration for formatting and linting.

## Installation

```bash
bun add -d @vitus-labs/tools-lint
```

## Usage

Create a `biome.json` in your project root:

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.11/schema.json",
  "extends": ["@vitus-labs/tools-lint/biome"]
}
```

## What's included

### Formatting

- 2 spaces, single quotes, no semicolons
- Trailing commas, LF line endings
- JSX uses double quotes
- Line width: 80

### Linting

Biome recommended rules plus:

- `noUnusedVariables` / `noUnusedImports` — error
- `useHookAtTopLevel` — error
- `noExplicitAny` — off
- `noConsole` — warn
- `noShadow` — warn

### Global variables

Pre-declared so the linter doesn't flag them: `__BROWSER__`, `__NATIVE__`, `__NODE__`, `__WEB__`, `__CLIENT__`, `__VERSION__`, `__VITUS_LABS_STORIES__`.

## License

MIT
