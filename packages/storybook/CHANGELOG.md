# Change Log

## 2.10.0

### Minor Changes

- [#259](https://github.com/vitus-labs/tools/pull/259) [`bfe33cb`](https://github.com/vitus-labs/tools/commit/bfe33cb0ebe21834c55f7532ba690746a811e771) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Require Node 24 or newer. CI tests Node 24 and 26. On Node 22, stay on 2.9.

### Patch Changes

- Updated dependencies [[`bfe33cb`](https://github.com/vitus-labs/tools/commit/bfe33cb0ebe21834c55f7532ba690746a811e771)]:
  - @vitus-labs/tools-core@2.10.0

## 2.9.2

### Patch Changes

- [#254](https://github.com/vitus-labs/tools/pull/254) [`237602b`](https://github.com/vitus-labs/tools/commit/237602b5441d6d03b64794fb61c9a3111c5d8f5a) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update dependencies to their latest versions and drop runtime dependencies that Node or a few local lines replace.
  
  Dependency updates:
  
  - **tools-lint**: `@biomejs/biome` `^2.6.9` → `^2.6.11`; the `$schema` of the published `biome.shared.json` points at 2.6.11.
  - **tools-rolldown**: `rolldown` `^1.3.4` → `^1.5.1`, `rolldown-plugin-dts` `^0.30.2` → `^0.31.3`. With TypeScript 7.1 the notices about a deprecated or experimental `tsgo` generator are gone. TypeScript 7.0 still works and still prints its deprecation notice. TypeScript 7.1 may write an equivalent but different declaration for destructured exports (`declare const { init }: Config`).
  - **tools-rollup**: `rollup` `^4.69.1` → `^4.71.1`, `@microsoft/api-extractor` `^7.60.2` → `^7.61.2`, `@rollup/plugin-node-resolve` `^16.0.3` → `^16.1.0`, `@rollup/plugin-replace` `^6.0.3` → `^6.1.0`, `@rollup/plugin-terser` `^1.0.2` → `^1.1.0`.
  - **tools-storybook**: Storybook packages `^10.6.9` → `^10.6.11`, `@chromatic-com/storybook` `^5.6.0` → `^5.6.1`, `vite` `^8.4.0` → `^8.4.5`.
  - **tools-mcp**: `@modelcontextprotocol/sdk` `^1.32.2` → `^1.32.3`. Scaffolded projects get `typescript` `^7.1.2`, `vite` `^8.4.5`, `@biomejs/biome` `^2.6.11`, `next` `^16.5.3` and `@types/react` `^19.3.4`.
  
  Removed runtime dependencies:
  
  - **tools-rolldown**, **tools-rollup**, **tools-nextjs-images**: `chalk`, replaced by `styleText` from `node:util`. Output is the same, with two differences: `NO_COLOR` is now honoured, and Azure Pipelines logs are plain unless `FORCE_COLOR=1` is set.
  - **tools-rollup**: `rollup-plugin-api-extractor` (last released in 2022), replaced by a small local plugin around `@microsoft/api-extractor`. `vl_build` no longer deletes every empty folder in your project after generating types, and no longer prints "tried to add a file position to a log or warning" next to each API Extractor warning. `config/api-extractor.json` is still merged when present.
  - **tools-rollup**: `tslib`, which only the removed plugin asked for. `importHelpers` keeps working.
  - **tools-nextjs-images**: `raw-loader`, replaced by a local loader with the same output for `?include`.
  - **tools-storybook**: `@storybook/react`, used only for a type that `@storybook/react-vite` also exports.
  
  **tools-core** has a new `style(...formats)` export, the terminal styling helper used by the build CLIs.
- Updated dependencies [[`237602b`](https://github.com/vitus-labs/tools/commit/237602b5441d6d03b64794fb61c9a3111c5d8f5a)]:
  - @vitus-labs/tools-core@2.9.2

## 2.9.1

### Patch Changes

- [#243](https://github.com/vitus-labs/tools/pull/243) [`53de5e0`](https://github.com/vitus-labs/tools/commit/53de5e08a1742fba03deccaa2f90a6afa4ce2eab) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Bug fixes and documentation drift.
  
  - **tools-rolldown / tools-rollup**: the default `globals` wrote React backwards (`react: 'React'` while every other entry is `{ GlobalName: 'module-id' }`), so after `swapGlobals` UMD/IIFE output mapped the module id `React` to the global `react`. The default is now `React: 'react'`, giving `output.globals` `{ react: 'React' }`.
  - **tools-rolldown / tools-rollup**: `global/index.d.ts` now declares `__VERSION__` (it was always injected with `replaceGlobals`, but undeclared).
  - **tools-favicon**: the built-in `platforms` no longer enable `coast` / `firefox`, which favicons v7 rejects with `Unsupported platform …` — `vl_favicon` with the defaults failed. A config that still enables either has it dropped with a warning instead of failing the run.
  - **tools-atlas**: the Markdown report heading no longer renders as `# Atlas — Dependency Analysis Report,`.
  - **tools-atlas**: version drift compares like for like — installed specs (`dependencies` + `devDependencies`) with each other and `peerDependencies` ranges only with other peer ranges — so a package's own dev pin vs its own peer range (`^11.14.0` vs `>= 11`) is no longer reported as drift. Drift entries gain a `kind: 'install' | 'peer'` field; peer drift renders as `name (peer)`.
  - **tools-atlas**: bundle size counts only shipped JavaScript (`.js` / `.mjs` / `.cjs` under `lib/`), skipping sourcemaps, `.d.ts` and visualizer HTML, and paths excluded by `!`-negated `package.json` `files` entries.
  - **tools-storybook**: auto-discovery now also treats a sibling `*.stories.*` file next to a component's `index.*` as a manual story (previously only `__stories__/` was checked), so such components no longer get a duplicate generated story.
  - **tools-mcp**: the `storybook` scaffold preset no longer writes `.storybook/main.ts` / `preview.ts`, which the `vl_stories*` scripts it sets up never read. Scaffold / `add_tooling` dependency ranges are aligned with the repo (biome `^2.6.9` + 2.6.9 schema, vitest `^5.1.2`, vite `^8.4.0`, react `^19.3.1`, `@types/react` `^19.3.3`, next `^16.4.6`).
  - **tools-vitest**: README now states that the default coverage exclude drops every `src/**/index.ts`, not only re-export barrels.
- Updated dependencies []:
  - @vitus-labs/tools-core@2.9.1

## 2.9.0

### Minor Changes

- [#241](https://github.com/vitus-labs/tools/pull/241) [`185fc05`](https://github.com/vitus-labs/tools/commit/185fc050b2ff3948d565a1b9db2593948cfdf52f) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update runtime dependencies to their latest versions.
  
  - **tools-lint**: `@biomejs/biome` `^2.5.15` → `^2.6.9`, and the published `biome.shared.json` `$schema` now points at the 2.6.9 schema. Biome 2.6 adds new recommended rules (e.g. `lint/correctness/noComponentHookFactories`), so projects extending the shared config may see new diagnostics.
  - **tools-rolldown**: `rolldown` `^1.2.12` → `^1.3.4`, `rolldown-plugin-dts` `^0.28.6` → `^0.30.2` (0.x breaking: the DTS config now uses `dtsOnly` instead of the deprecated `emitDtsOnly`; output is unchanged), `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`. With TypeScript 7.0 the plugin prints a deprecation notice recommending TypeScript 7.1+; declarations are still emitted.
  - **tools-storybook**: `@storybook/addon-designs` `^11.1.4` → `^12.0.0` (major), Storybook packages `^10.6.1` → `^10.6.9`, `@chromatic-com/storybook` `^5.4.0` → `^5.6.0`, `vite` `^8.3.3` → `^8.4.0`.
  - **tools-rollup**: `rollup` `^4.64.0` → `^4.69.1`, `@microsoft/api-extractor` `^7.59.4` → `^7.60.2`, `@rollup/plugin-terser` `^1.0.0` → `^1.0.2`, `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`, `tslib` `^2.8.1` → `^2.9.1`.
  - **tools-atlas**: `commander` `^15.0.0` → `^15.1.0`.
  - **tools-mcp**: `@modelcontextprotocol/sdk` `^1.32.1` → `^1.32.2`, `zod` `~4.6.5` → `~4.6.7`.

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.9.0

## 2.8.0

### Patch Changes

- [#210](https://github.com/vitus-labs/tools/pull/210) [`fc427ac`](https://github.com/vitus-labs/tools/commit/fc427aca7b0d0c75f28e0dba36dd76de10e099b4) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update dependencies to their latest minor/patch versions
  
  - `rolldown` 1.2.6 -> 1.2.12, `rolldown-plugin-dts` 0.28.2 -> 0.28.6
  - `rollup` 4.63 -> 4.64, `@microsoft/api-extractor` 7.59.0 -> 7.59.4
  - `chalk` 6.0.0 -> 6.0.1
  - `@biomejs/biome` 2.5.10 -> 2.5.15
  - Storybook 10.5 -> 10.6 and related addons, `vite` 8.2 -> 8.3
  - `@modelcontextprotocol/sdk` 1.30 -> 1.32, `zod` 4.4 -> 4.6

- [#221](https://github.com/vitus-labs/tools/pull/221) [`38328b1`](https://github.com/vitus-labs/tools/commit/38328b113686718fbc0371256a37092c7a5114b4) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Fix several storybook package bugs: standard CSF stories are no longer dropped by the manual indexer (it now delegates to the default indexers); monorepo mode (`vl_stories-monorepo*`) now actually activates; auto-discovery is an explicit opt-in (`autoDiscovery`) that adds the index globs it needs; `ui.theme` now drives the manager theme; `backgrounds.default` is mapped to the Storybook 10 `backgrounds` global; virtual stories use a `.tsx` id and escape interpolated names; `configDir` uses `fileURLToPath`; the next/font mock uses Vite 8 `optimizeDeps.rolldownOptions`; package `types`/`exports` now resolve typings; unused `@storybook/react-native` dependency removed.
- Updated dependencies [[`1e4cbf1`](https://github.com/vitus-labs/tools/commit/1e4cbf10abd60aa9f1616087dc24204e951113ae)]:
  - @vitus-labs/tools-core@2.8.0

## 2.7.1

### Patch Changes

- [#191](https://github.com/vitus-labs/tools/pull/191) [`0f34da5`](https://github.com/vitus-labs/tools/commit/0f34da53478d885731e82a9e0f750be2b5f115df) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Pin internal dependencies to the exact version being released
  
  Published packages referenced each other by a range resolved from
  `bun.lock`, whose recorded workspace versions are only refreshed when the
  lockfile is regenerated from scratch. `bun install` leaves them alone, even
  with `--force`, so after `changeset version` they still held the previous
  release's numbers — `@vitus-labs/tools-rolldown@2.6.3` shipped depending on
  `@vitus-labs/tools-core@^2.5.0`, two releases behind.
  
  Internal dependencies are now resolved from the versions on disk and pinned
  exactly, so every package in a release references exactly its siblings from
  that same release.
- Updated dependencies [[`0f34da5`](https://github.com/vitus-labs/tools/commit/0f34da53478d885731e82a9e0f750be2b5f115df)]:
  - @vitus-labs/tools-core@2.7.1

## 2.7.0

### Patch Changes

- [#185](https://github.com/vitus-labs/tools/pull/185) [`67126df`](https://github.com/vitus-labs/tools/commit/67126dfb01e4e3e9e475096547a1ea2026884290) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update dependencies to their latest versions
  
  - `chalk` 5 -> 6 (Node >= 22, already the minimum for these packages)
  - `rolldown` 1.1 -> 1.2, `rolldown-plugin-dts` 0.26 -> 0.28
  - `rollup` 4.62 -> 4.63, `@microsoft/api-extractor` 7.58 -> 7.59, `rollup-plugin-visualizer` 7.0 -> 7.1
  - `@biomejs/biome` 2.5.1 -> 2.5.10
  - Storybook 10.4 -> 10.5 and related addons
  - `@modelcontextprotocol/sdk` 1.29 -> 1.30, `zod` 4.3 -> 4.4
  - `favicons` 7.3.0 -> 7.3.1
- Updated dependencies [[`170e907`](https://github.com/vitus-labs/tools/commit/170e907c87385965f191cd13074f2922319dfc23)]:
  - @vitus-labs/tools-core@2.7.0

## 2.6.3

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.6.3

## 2.6.2

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.6.2

## 2.6.1

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.6.1

## 2.6.0

### Patch Changes

- [#156](https://github.com/vitus-labs/tools/pull/156) [`afa223f`](https://github.com/vitus-labs/tools/commit/afa223f7d3ac8f9b41f4f5b547acb2ab14c9e6e1) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Routine dep refresh + CI action bumps.

  **Notable**: rolldown 1.1.1 → 1.1.3, rolldown-plugin-dts 0.25.2 → 0.26.0 (verified — integration tests for single-pass DTS still green), rollup 4.61.1 → 4.62.2, @microsoft/api-extractor 7.58.8 → 7.58.9, storybook 10.4.4 → 10.4.6, vite 8.0.16 → 8.1.0, vitest 4.1.8 → 4.1.9, @types/node 25.9 → 26.0 (major; no consumer rewrite needed).

  **zod held at `~4.3.6`** (recurring): `--latest` again tried to bump to 4.4.x; still breaks `@modelcontextprotocol/sdk` 1.29.0's `AnySchema` type. SDK hasn't shipped zod-4.4-compatible types yet.

  **Storybook peer ranges restored to wide** (recurring): `react`/`react-dom` → `>=19`, `react-native` → `>=0.74`, `react-native-web` → `>=0.19`.

  **Biome held at `~2.4.16`** — 2.5.1 introduced breaking config-schema changes (`linter.rules.recommended` → `preset`, `nursery.noShadow` rule removed/relocated, root-mode default flipped). The `biome migrate` command applied a partial migration that produced a worse-broken config (1,658 lint errors due to expanded include scope). Pinning to 2.4.x for this PR; biome 2.5 migration is its own scoped change.

  **CI actions** (SHA-pinned): actions/cache v5.0.5 → **v6.0.0** (major), actions/checkout v6.0.3 → **v7.0.0** (major).

  Verified e2e: 579 tests pass, typecheck + lint clean, all 10 packages build, `bun audit --audit-level=critical` clean, zero leaked `__dts_tmp*` dirs.

- [#150](https://github.com/vitus-labs/tools/pull/150) [`028fef7`](https://github.com/vitus-labs/tools/commit/028fef7200973141fc47fc57bffc73db1855bcad) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Routine dep refresh + CI action bumps.

  **Notable runtime/dev**: rolldown 1.0.3 → 1.1.1, rolldown-plugin-dts 0.25.1 → 0.25.2, rollup 4.60.4 → 4.61.1, ts-patch 4 (already on), commander 14 → 15 (major, no rewrite needed), favicons 7.2 → 7.3, typescript-transform-paths 3.5 → 4.0 (major, no rewrite needed), storybook 10.4.0 → 10.4.4, vite 8.0.13 → 8.0.16, next 16.2.6 → 16.2.9, vitest 4.1.6 → 4.1.8, biome 2.4.15 → 2.4.16, @types/node 25.8 → 25.9, react 19.2.6 → 19.2.7.

  **zod held at `~4.3.6`** — `bun update --latest` again tried to bump to 4.4.x, which still breaks `@modelcontextprotocol/sdk` 1.29.0's `AnySchema` type (the SDK has not yet shipped zod-4.4-compatible types).

  **Storybook peer ranges restored to wide** (recurring `--latest` regression): `react`/`react-dom` → `>=19`, `react-native` → `>=0.74`, `react-native-web` → `>=0.19`.

  **CI actions** (SHA-pinned): checkout v6.0.2 → v6.0.3, changesets/action v1.8.0 → v1.9.0, codecov/codecov-action v6.0.0 → v7.0.0 (major), step-security/harden-runner v2.19.3 → v2.19.4, github/codeql-action v4.35.5 → v4.36.2.

  Verified e2e: 576 tests pass, typecheck + lint clean, all 10 packages build.

- Updated dependencies [[`afa223f`](https://github.com/vitus-labs/tools/commit/afa223f7d3ac8f9b41f4f5b547acb2ab14c9e6e1)]:
  - @vitus-labs/tools-core@2.6.0

## 2.5.0

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.5.0

## 2.4.0

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.4.0

## 2.3.1

### Patch Changes

- [#134](https://github.com/vitus-labs/tools/pull/134) [`0a8a65b`](https://github.com/vitus-labs/tools/commit/0a8a65bf010aed4944317fa2c6617ca30118769c) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update all dependencies to latest and bump CI actions.

  **Runtime/dev deps**: rolldown 1.0.0-rc.17 → 1.0.1, rolldown-plugin-dts 0.23.2 → 0.25.1, rollup 4.60.2 → 4.60.4, ts-patch 3.3.0 → 4.0.1 (major — verified, no code changes needed), storybook 10.3.5 → 10.4, vite 8.0.10 → 8.0.13, next 16.2.4 → 16.2.6, @types/node 25.6 → 25.8, biome 2.4.13 → 2.4.15, vitest 4.1.5 → 4.1.6, react 19.2.5 → 19.2.6, `@vitus-labs/tools-lint` 1.15.5 → 2.3.0.

  **zod held at `~4.3.6`** (was `^4.4.3` candidate): zod 4.4.x changed `ZodString`/`ZodEnum` internals so they no longer satisfy the MCP SDK's `AnySchema` type. `@modelcontextprotocol/sdk` is already at its latest (1.29.0) and its published types were built against zod 4.3.x. Pinned to `~4.3.6` (4.3.x patches allowed, 4.4 blocked) until the SDK ships zod-4.4-compatible types. Not a fixable-on-our-side rewrite — the incompatibility is entirely between two third-party packages' type definitions.

  **Storybook peer ranges restored**: `bun update --latest` again narrowed `react`/`react-dom`/`react-native`/`react-native-web` peers; reverted to the intended wide ranges (`>=19`, `>=0.74`, `>=0.19`).

  **CI actions**: setup-node v6.3.0 → v6.4.0, changesets/action v1.7.0 → v1.8.0, step-security/harden-runner v2.17.0 → v2.19.3, github/codeql-action v4.35.1 → v4.35.5 (all SHA-pinned).

  Verified e2e: 565 tests pass, typecheck + lint clean across all 10 packages, all 10 packages build.

- Updated dependencies []:
  - @vitus-labs/tools-core@2.3.1

## 2.3.0

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.3.0

## 2.2.0

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@2.2.0

## 2.1.0

### Patch Changes

- Updated dependencies [[`a8659c5`](https://github.com/vitus-labs/tools/commit/a8659c5af954580e3b7ee98ae94e9ef84aa2f0ff)]:
  - @vitus-labs/tools-core@2.1.0

## 2.0.0

### Patch Changes

- [#110](https://github.com/vitus-labs/tools/pull/110) [`e837583`](https://github.com/vitus-labs/tools/commit/e8375834e2c55ebecc9bc5bf476c6e157dae23a8) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Bulk dependency updates and TypeScript 6 migration.

  **Breaking (typescript)**: TypeScript peer dep bumped from `^5.9.3` to `^6.0.3`. Consumers must upgrade to TypeScript 6.

  **Notable internal updates**:

  - `@modelcontextprotocol/sdk` 1.27 → 1.29, `zod` 3 → 4 (mcp)
  - `vite` 7 → 8, `storybook` 10.2 → 10.3 (storybook)
  - `rolldown` rc.9 → rc.17, `rolldown-plugin-dts` 0.22 → 0.23 (rolldown)
  - `rollup` 4.59 → 4.60 (rollup)
  - `next` 16.1 → 16.2 (nextjs, nextjs-images)
  - `vitest` 4.1.0 → 4.1.5 (vitest)

  **Storybook peer deps restored**: Earlier auto-update inadvertently narrowed `react`, `react-dom`, `react-native`, and `react-native-web` peer ranges. Restored to original wide ranges.

  Other packages received patch-level dev dep bumps and a TypeScript 6 baseUrl cleanup in tsconfigs (no consumer-facing change).

- Updated dependencies [[`e837583`](https://github.com/vitus-labs/tools/commit/e8375834e2c55ebecc9bc5bf476c6e157dae23a8)]:
  - @vitus-labs/tools-core@2.0.0

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @vitus-labs/tools-core@1.15.1

## 1.15.0

### Patch Changes

- [`41ac6c5`](https://github.com/vitus-labs/tools/commit/41ac6c5288dec3d1e113db15c2a62a042174f6b4) Thanks [@vitbokisch](https://github.com/vitbokisch)! - **vitest**: Upgrade to vite 8 peer dependency. Plugin types use `unknown[]` for cross-version compatibility.

  **rolldown**: Skip passthrough exports (e.g. `"./package.json": "./package.json"`) and exports without build conditions.

  **all**: Update next 16.1.7, vite 8.0.0. Fix publish script tarball parsing.

- Updated dependencies [[`41ac6c5`](https://github.com/vitus-labs/tools/commit/41ac6c5288dec3d1e113db15c2a62a042174f6b4)]:
  - @vitus-labs/tools-core@1.15.0

## 1.14.0

### Patch Changes

- [`3605125`](https://github.com/vitus-labs/tools/commit/36051255315da3d87a2a6b8d6b7ecd8cb9f718f9) Thanks [@vitbokisch](https://github.com/vitbokisch)! - **rolldown**: Auto-derive build entries from package.json subpath exports (e.g., `"./devtools"`, `"./validation/zod"`). Generates separate `.d.ts` declarations per subpath.

  **vitest**: Export `DEFAULT_COVERAGE_EXCLUDE` and `DEFAULT_COVERAGE_INCLUDE` for `mergeConfig` compatibility. Add `coverageInclude` option.

  **all**: Switch to `workspace:^` protocol, custom publish script with OIDC provenance.

- Updated dependencies [[`3605125`](https://github.com/vitus-labs/tools/commit/36051255315da3d87a2a6b8d6b7ecd8cb9f718f9)]:
  - @vitus-labs/tools-core@1.14.0

## 1.13.0

### Minor Changes

- [`d76a254`](https://github.com/vitus-labs/tools/commit/d76a2541c1149d88c2d6af50181e502b78c6d1ec) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Add advanced rolldown build options (entries, bundleAll, copyFiles, banner/footer, alias, plugins) for non-library targets like Chrome extensions, CLI tools, and Lambda functions. Replace Lerna with Changesets for versioning and changelog generation.

### Patch Changes

- Updated dependencies [[`d76a254`](https://github.com/vitus-labs/tools/commit/d76a2541c1149d88c2d6af50181e502b78c6d1ec)]:
  - @vitus-labs/tools-core@1.13.0

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.5.2-alpha.1](https://github.com/vitus-labs/tools/compare/v1.5.2-alpha.0...v1.5.2-alpha.1) (2026-02-07)

**Note:** Version bump only for package @vitus-labs/tools-storybook

## [1.5.2-alpha.0](https://github.com/vitus-labs/tools/compare/v1.5.1...v1.5.2-alpha.0) (2026-02-06)

**Note:** Version bump only for package @vitus-labs/tools-storybook
