---
"@vitus-labs/tools-atlas": patch
"@vitus-labs/tools-favicon": patch
"@vitus-labs/tools-mcp": patch
"@vitus-labs/tools-rolldown": patch
"@vitus-labs/tools-rollup": patch
"@vitus-labs/tools-storybook": patch
"@vitus-labs/tools-vitest": patch
---

Bug fixes and documentation drift.

- **tools-rolldown / tools-rollup**: the default `globals` wrote React backwards (`react: 'React'` while every other entry is `{ GlobalName: 'module-id' }`), so after `swapGlobals` UMD/IIFE output mapped the module id `React` to the global `react`. The default is now `React: 'react'`, giving `output.globals` `{ react: 'React' }`.
- **tools-rolldown / tools-rollup**: `global/index.d.ts` now declares `__VERSION__` (it was always injected with `replaceGlobals`, but undeclared).
- **tools-favicon**: the built-in `platforms` no longer enable `coast` / `firefox`, which favicons v7 rejects with `Unsupported platform …` — `vl_favicon` with the defaults failed. A config that still enables either has it dropped with a warning instead of failing the run.
- **tools-atlas**: the Markdown report heading no longer renders as `# Atlas — Dependency Analysis Report,`.
- **tools-atlas**: version drift compares like for like — installed specs (`dependencies` + `devDependencies`) with each other and `peerDependencies` ranges only with other peer ranges — so a package's own dev pin vs its own peer range (`^11.14.0` vs `>= 11`) is no longer reported as drift. Drift entries gain a `kind: 'install' | 'peer'` field; peer drift renders as `name (peer)`.
- **tools-atlas**: bundle size counts only shipped JavaScript (`.js` / `.mjs` / `.cjs` under `lib/`), skipping sourcemaps, `.d.ts` and visualizer HTML, and paths excluded by `!`-negated `package.json` `files` entries.
- **tools-storybook**: auto-discovery now also treats a sibling `*.stories.*` file next to a component's `index.*` as a manual story (previously only `__stories__/` was checked), so such components no longer get a duplicate generated story.
- **tools-mcp**: the `storybook` scaffold preset no longer writes `.storybook/main.ts` / `preview.ts`, which the `vl_stories*` scripts it sets up never read. Scaffold / `add_tooling` dependency ranges are aligned with the repo (biome `^2.6.9` + 2.6.9 schema, vitest `^5.1.2`, vite `^8.4.0`, react `^19.3.1`, `@types/react` `^19.3.3`, next `^16.4.6`).
- **tools-vitest**: README now states that the default coverage exclude drops every `src/**/index.ts`, not only re-export barrels.
