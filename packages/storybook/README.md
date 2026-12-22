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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/storybook-dark.svg">
    <img alt="@vitus-labs/tools-storybook" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/storybook-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-storybook

Preconfigured [Storybook 10](https://storybook.js.org) setup for React projects with Vite, Next.js, or React Native.

Includes auto-discovery of components, rocketstories integration, and curated addon presets.

## Installation

```bash
bun add -d @vitus-labs/tools-storybook
```

**Peer dependencies:** `react >= 19`, `react-dom >= 19`

For React Native projects, also install: `react-native >= 0.74`, `react-native-web >= 0.19`

## Usage

### CLI commands

Add to your `package.json`:

```json
{
  "scripts": {
    "stories": "vl_stories",
    "stories:build": "vl_stories-build"
  }
}
```

For monorepos:

```json
{
  "scripts": {
    "stories": "vl_stories-monorepo",
    "stories:build": "vl_stories-monorepo-build"
  }
}
```

### Storybook config files

No `.storybook/` directory is needed. The `vl_stories*` commands run Storybook with this package's own built-in config directory, so a `.storybook/` folder in your project is **not** read by them — configure everything through `vl-tools.config.mjs`.

Only if you run Storybook's own CLI (`storybook dev -c .storybook`) instead, re-use the presets like this:

```ts
// .storybook/main.ts
export { default } from '@vitus-labs/tools-storybook/storybook/main'
```

```ts
// .storybook/preview.ts
export { default } from '@vitus-labs/tools-storybook/storybook/preview'
```

```ts
// .storybook/manager.ts — side-effect module, it has no default export
import '@vitus-labs/tools-storybook/storybook/manager'
```

## Features

### Auto-discovery

Components can be automatically discovered and turned into stories without writing manual `.stories.tsx` files. Auto-discovery is **opt-in** (`autoDiscovery: true`): it adds `index.*` globs to the stories globs, so the indexer sees component `index.ts` files and generates virtual story modules. Components that already have manual stories — a sibling `*.stories.*` file next to the component's `index.*` or any `*.stories.*` file in its `__stories__/` folder — are skipped.

A component counts as rocketstyle when its `index.*` source calls any of `.config(` / `.theme(` / `.states(` / `.variants(` / `.sizes(` / `.multiple(` / `.readOnly(` — a loose text heuristic (no rocketstyle import is required, so components extending another rocketstyle component are detected). A plain React component that happens to call e.g. `.config(` gets rocketstyle-style stories; give it a manual story to opt out.

- **Rocketstyle components** get stories with dimension exports (states, sizes, variants) and pseudo-state rendering. The generated stories import from the configured `rocketstories.module` (default `@vitus-labs/rocketstories`), which is not a dependency of this package — install it in your project
- **Plain React components** get a basic story with title and default render

### Rocketstories integration

The Vite plugin generates story imports from a configurable rocketstories module. This allows auto-discovered stories to use your project's `init()` factory with decorators (ThemeProvider, etc.).

### Frameworks

- `vite` — uses `@storybook/react-vite` (default)
- `next` — uses `@storybook/nextjs-vite` with `next/font` mocking
- `react-native` — uses `@storybook/react-vite` with `react-native-web` aliasing and `.native.*` extension priority

The web frameworks (`vite`, `next`) resolve `.web.*` files first instead.

### Included addons

a11y, chromatic, designs, docs, dark-mode, pseudo-states, themes, vitest, viewport, controls, actions, measure, outline, toolbars, backgrounds

## Configuration

Configure via `vl-tools.config.mjs` (key: `stories`):

```js
export default {
  stories: {
    framework: 'next',
    port: 6006,
    outDir: '/docs',
    storiesDir: ['/src/**/*.stories.@(js|jsx|ts|tsx|md|mdx)'],
    rocketstories: {
      module: '@my-org/rocketstories',
      export: 'storyOf',
    },
    addons: {
      docs: true,
      a11y: true,
      chromatic: true,
      themes: true,
      vitest: true,
    },
    autoDiscovery: false, // set true to generate stories from component index files
    globals: {},
    ui: { theme: 'dark' }, // 'dark' | 'light' (manager UI theme)
  },
}
```

### `rocketstories`

| Option | Default | Description |
|---|---|---|
| `module` | `@vitus-labs/rocketstories` | The npm module to import rocketstories from |
| `export` | `rocketstories` | The named export to use from the module |

This controls what auto-discovered stories import. When your rocketstories wrapper uses `init({ decorators: [ThemeProvider] })`, auto-discovered stories automatically get your decorators.

## Exports

| Export | Description |
|---|---|
| `@vitus-labs/tools-storybook` | Config utilities (`CONFIG`, `TS_CONFIG`, types) |
| `@vitus-labs/tools-storybook/storybook` | Programmatic options used by the CLI: `storybookStandalone` (dev) and `storybookBuild` (static build) |
| `@vitus-labs/tools-storybook/storybook/main` | Storybook main config |
| `@vitus-labs/tools-storybook/storybook/preview` | Storybook preview config |
| `@vitus-labs/tools-storybook/storybook/manager` | Storybook manager config |

## License

MIT
