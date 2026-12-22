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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/mcp-dark.svg">
    <img alt="@vitus-labs/tools-mcp" src="https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets/mcp-light.svg" height="64">
  </picture>
</div>
<!-- LOGO:END -->

# @vitus-labs/tools-mcp

MCP (Model Context Protocol) server for AI assistants to scaffold, configure, and diagnose @vitus-labs/tools projects.

Exposes 3 tools and 12 documentation resources over stdio transport, enabling Claude, Cursor, Copilot, and other MCP-compatible AI assistants to work with @vitus-labs/tools out of the box.

## Installation

```bash
bun add -d @vitus-labs/tools-mcp
```

## Usage

### As a CLI (stdio transport)

```bash
npx vl_mcp
```

### With Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "vitus-labs-tools": {
      "command": "npx",
      "args": ["vl_mcp"]
    }
  }
}
```

### With Claude Code

Add to your project's `.mcp.json`:

```json
{
  "mcpServers": {
    "vitus-labs-tools": {
      "command": "npx",
      "args": ["vl_mcp"]
    }
  }
}
```

### Programmatic

```ts
import { createServer } from '@vitus-labs/tools-mcp'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

const server = createServer()
const transport = new StdioServerTransport()
await server.connect(transport)
```

## Tools

### `scaffold_package`

Scaffold a new project pre-configured with @vitus-labs/tools.

| Parameter | Type | Description |
|---|---|---|
| `name` | string | Package name (e.g. `@my-org/my-lib`) |
| `directory` | string | Absolute path to create the project in |
| `preset` | `library` \| `nextjs` \| `storybook` | Project type |

**Presets:**

- **library** — rolldown build, vitest, typescript, biome lint
- **nextjs** — Next.js app with @vitus-labs/tools-nextjs integration
- **storybook** — Storybook setup with @vitus-labs/tools-storybook

Refuses to run if `directory` already contains a `package.json` (use `add_tooling` instead). Any other file that already exists is left untouched and reported as skipped — nothing is overwritten.

Dependency ranges written by both `scaffold_package` and `add_tooling` (from `src/versions.ts`):

| Dependency | Range |
|---|---|
| `@vitus-labs/tools-*` | `^2.0.0` |
| `typescript` | `^7.1.2` |
| `vitest`, `@vitest/coverage-v8` | `^5.1.2` |
| `vite` | `^8.4.5` |
| `@biomejs/biome` | `^2.6.11` |
| `react`, `react-dom` | `^19.3.1` |
| `@types/react` | `^19.3.4` |
| `next` | `^16.5.3` |

### `add_tooling`

Add @vitus-labs/tools packages to an existing project. Merges dependencies, scripts, and config files into the existing package.json.

Nothing existing is overwritten: a dependency already declared in any dependency section (`dependencies`, `devDependencies`, `peerDependencies`, `optionalDependencies`), a script with the same name, or a config file that already exists is skipped and listed in the result.

| Parameter | Type | Description |
|---|---|---|
| `directory` | string | Absolute path to project root (must contain package.json) |
| `tools` | string[] | Tools to add: `typescript`, `lint`, `vitest`, `rolldown`, `rollup`, `nextjs`, `nextjs-images`, `storybook`, `favicon`, `atlas` |

### `diagnose_config`

Analyze a project for @vitus-labs/tools configuration issues.

| Parameter | Type | Description |
|---|---|---|
| `directory` | string | Absolute path to the project root to diagnose |

**Checks:**

| Check | Severity | Description |
|---|---|---|
| Missing package.json | error | No package.json found |
| Invalid JSON | error | package.json is not valid JSON |
| Missing ESM | warning | Missing `"type": "module"` |
| Missing tsconfig | warning | No tsconfig.json |
| Non-preset tsconfig | info | tsconfig.json `extends` something other than @vitus-labs/tools-typescript |
| Missing Biome | warning | No biome.json / biome.jsonc and no ESLint config |
| ESLint instead of Biome | info | No Biome config, but an ESLint config was found |
| Missing vl-tools.config | info | No vl-tools.config.mjs |
| Missing exports.types | warning | exports["."].types not set |
| Missing exports.import | warning | exports["."].import not set |
| Missing import extensions | error | Relative imports in `src/` (`.ts`/`.tsx`/`.mts`/`.cts`, excluding tests and `.d.ts`) without an explicit file extension. Any explicit extension is accepted (`.js`, `.ts`, `.json`, `.css`, …); at most 20 are listed individually, the rest are summarized in one extra issue |
| Missing dependencies | error | Scripts reference tools not in dependencies |

## Resources

| URI | Description |
|---|---|
| `docs://vitus-labs/overview` | Overview of all packages with quick start |
| `docs://vitus-labs/packages/{name}` | Per-package documentation (core, rolldown, rollup, typescript, lint, vitest, nextjs, nextjs-images, storybook, favicon, atlas) |

## License

MIT
