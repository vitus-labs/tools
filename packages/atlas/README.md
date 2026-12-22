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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/atlas-dark.svg">
    <img alt="@vitus-labs/tools-atlas" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/atlas-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-atlas

Interactive dependency graph visualizer and monorepo health analyzer.

Generates a standalone HTML page with [ECharts](https://echarts.apache.org) charts (force, tree, matrix views) and AI-readable reports (Markdown/JSON) with actionable suggestions.

## Installation

```bash
bun add -d @vitus-labs/tools-atlas
```

## Usage

### CLI

Add to your `package.json`:

```json
{
  "scripts": {
    "atlas": "vl_atlas"
  }
}
```

Run it:

```bash
bun run atlas
```

### CLI Options

```
vl_atlas [options]
  -o, --output <path>         Output HTML path (default: ./atlas.html)
  -w, --workspaces <globs...> Workspace patterns
  --dep-types <types...>      Dependency types to include
  --include <patterns...>     Only include matching packages
  --exclude <patterns...>     Exclude matching packages
  --no-open                   Don't auto-open the HTML
  --title <title>             Page title
  --report <format>           Generate report: 'markdown' or 'json'
  --no-report                 Skip report generation
```

### Programmatic API

```ts
import { generateAtlas } from '@vitus-labs/tools-atlas'

await generateAtlas({
  workspaces: ['packages/*'],
  depTypes: ['dependencies', 'peerDependencies'],
  include: [],
  exclude: [],
  outputPath: './atlas.html',
  echartsCdn: 'https://cdn.jsdelivr.net/npm/echarts@5.6.1/dist/echarts.min.js',
  open: false,
  title: 'Atlas — Dependency Graph',
  report: 'markdown',
})
```

`generateAtlas()` takes a complete `AtlasConfig` — every field is required. Defaults (and `vl-tools.config.mjs` values) are applied only by the `vl_atlas` CLI, not by the function.

## Configuration

Configure via `vl-tools.config.mjs` (key: `atlas`):

```js
export default {
  atlas: {
    workspaces: ['packages/*'],
    depTypes: ['dependencies', 'peerDependencies', 'devDependencies'],
    include: [],
    exclude: [],
    outputPath: './atlas.html',
    echartsCdn: 'https://cdn.jsdelivr.net/npm/echarts@5.6.1/dist/echarts.min.js',
    open: true,
    title: 'Atlas — Dependency Graph',
    report: 'markdown',
  },
}
```

| Option | Default | Description |
|---|---|---|
| `workspaces` | `['packages/*']` | Glob patterns for workspace directories |
| `depTypes` | `['dependencies', 'peerDependencies', 'devDependencies']` | Dependency types to include |
| `include` | `[]` | Only include packages matching these patterns |
| `exclude` | `[]` | Exclude packages matching these patterns |
| `outputPath` | `'./atlas.html'` | Output HTML file path |
| `echartsCdn` | jsDelivr `echarts@5.6.1` | URL of the ECharts script loaded by the HTML page (an SRI hash is added only for the default URL) |
| `open` | `true` | Auto-open the HTML in browser |
| `title` | `'Atlas — Dependency Graph'` | Page title |
| `report` | `'markdown'` | Report format: `'markdown'`, `'json'`, `true` (both), or `false` |

`include` / `exclude` match package **names**. A pattern containing `*` is a wildcard (`@scope/*`); a pattern without `*` is an exact-name match (`ui` does not match `@scope/ui`).

## Analysis

Atlas runs the following analyses on your monorepo:

| Analysis | Description |
|---|---|
| **Cycles** | Detects circular dependencies via DFS coloring |
| **Impact** | Maps transitive dependents via reverse BFS |
| **Depth** | Computes dependency chain depth and critical path |
| **Bundle Size** | Estimates shipped `lib/` size (own + transitive): only `.js` / `.mjs` / `.cjs` files count — sourcemaps, `.d.ts` and build reports don't — and paths excluded by `!`-negated `package.json` `files` entries are skipped |
| **Version Drift** | Flags external dependencies with mismatched specs across packages, comparing like for like: installed specs (`dependencies` + `devDependencies`) with each other, and `peerDependencies` ranges only with other peer ranges (reported as `name (peer)`). A package's own dev pin vs its own peer range is never drift |
| **Health Score** | 0-100 score per package based on cycles, orphans, depth, drift |
| **Change Frequency** | Git commit frequency per package + hotspot detection |

## Visualization

The HTML output includes three switchable chart views:

- **Force** — Interactive force-directed graph. Nodes sized by impact, cycle nodes highlighted in red.
- **Tree** — Hierarchical DAG layout by dependency depth.
- **Matrix** — NxN heatmap showing dependency relationships.

Plus a sidebar with search/filter, dependency type legend, and analysis panels.

## Report

The generated report includes actionable suggestions:

- Cycle-breaking recommendations
- Deep chain flattening advice
- Orphan package warnings
- Version alignment suggestions
- Hotspot risk alerts (high-impact + high-churn packages)

## License

MIT
