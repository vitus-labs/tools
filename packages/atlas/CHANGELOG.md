# @vitus-labs/tools-atlas

## 2.10.0

### Minor Changes

- [#259](https://github.com/vitus-labs/tools/pull/259) [`bfe33cb`](https://github.com/vitus-labs/tools/commit/bfe33cb0ebe21834c55f7532ba690746a811e771) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Require Node 24 or newer. CI tests Node 24 and 26. On Node 22, stay on 2.9.

### Patch Changes

- Updated dependencies [[`bfe33cb`](https://github.com/vitus-labs/tools/commit/bfe33cb0ebe21834c55f7532ba690746a811e771)]:
  - @vitus-labs/tools-core@2.10.0

## 2.9.2

### Patch Changes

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

### Patch Changes

- [#241](https://github.com/vitus-labs/tools/pull/241) [`185fc05`](https://github.com/vitus-labs/tools/commit/185fc050b2ff3948d565a1b9db2593948cfdf52f) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update runtime dependencies to their latest versions.
  
  - **tools-lint**: `@biomejs/biome` `^2.5.15` → `^2.6.9`, and the published `biome.shared.json` `$schema` now points at the 2.6.9 schema. Biome 2.6 adds new recommended rules (e.g. `lint/correctness/noComponentHookFactories`), so projects extending the shared config may see new diagnostics.
  - **tools-rolldown**: `rolldown` `^1.2.12` → `^1.3.4`, `rolldown-plugin-dts` `^0.28.6` → `^0.30.2` (0.x breaking: the DTS config now uses `dtsOnly` instead of the deprecated `emitDtsOnly`; output is unchanged), `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`. With TypeScript 7.0 the plugin prints a deprecation notice recommending TypeScript 7.1+; declarations are still emitted.
  - **tools-storybook**: `@storybook/addon-designs` `^11.1.4` → `^12.0.0` (major), Storybook packages `^10.6.1` → `^10.6.9`, `@chromatic-com/storybook` `^5.4.0` → `^5.6.0`, `vite` `^8.3.3` → `^8.4.0`.
  - **tools-rollup**: `rollup` `^4.64.0` → `^4.69.1`, `@microsoft/api-extractor` `^7.59.4` → `^7.60.2`, `@rollup/plugin-terser` `^1.0.0` → `^1.0.2`, `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`, `tslib` `^2.8.1` → `^2.9.1`.
  - **tools-atlas**: `commander` `^15.0.0` → `^15.1.0`.
  - **tools-mcp**: `@modelcontextprotocol/sdk` `^1.32.1` → `^1.32.2`, `zod` `~4.6.5` → `~4.6.7`.
- Updated dependencies []:
  - @vitus-labs/tools-core@2.9.0

## 2.8.0

### Patch Changes

- [#219](https://github.com/vitus-labs/tools/pull/219) [`b2dbeb3`](https://github.com/vitus-labs/tools/commit/b2dbeb3e8a07d2a085d83a2124f9a83d44a1b12e) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Fix correctness and performance issues in atlas.
  
  - Change frequency now works when run from a subdirectory (paths resolved against the git toplevel; `core.quotepath=off`).
  - Workspace patterns are resolved with `tinyglobby`: explicit paths, `packages/*/x`, `**` and `!negated` patterns now work.
  - Duplicate edges (one per dep type) are merged into a single edge with `depTypes`; edge counts and distributions no longer inflate.
  - HTML report escapes the title and embedded data (no `</script>` breakout); SRI `integrity` is only emitted for the default echarts URL.
  - Unknown `--report` / `--dep-types` values are rejected; all report files written are logged.
  - `bundle-size` no longer zeroes a directory on one bad entry and does not follow symlinks.
  - BFS queues are O(n); transitive size and version drift reuse cached data.
  - Behavior change: `--include` / `--exclude` patterns without `*` are now exact package-name matches (previously substring matches, so `--exclude core` removed every package containing "core").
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

- [#144](https://github.com/vitus-labs/tools/pull/144) [`6d6801c`](https://github.com/vitus-labs/tools/commit/6d6801c51df82cebfe9dbaf40f79edc5a90d8537) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Three proven perf wins in the atlas analysis pipeline, each measured against the real codebase and regression-locked.

  **1. change-frequency: 2N git spawns → 1 git spawn**

  `analyzeChangeFrequency` used to invoke `git log` twice for every package (once for commit count, once for last-changed date). Replaced with a single `git log --name-only --since=90.days --format=__COMMIT__%H %cI` over the whole repo, bucketed in-memory by which package path each touched file belongs to. Longest-prefix-first matching prevents `pkg-a` from absorbing files from `pkg-a-extra/`. Commit dedup within a single commit's file list.

  Measured on this 12-package monorepo:

  - old: **329ms** (24 git spawns)
  - new: **27ms** standalone / 85ms via full production path (1 git spawn)
  - ~12× wall-clock on this repo; scales to ~100× on 100-package monorepos (was O(N) sync spawns, now O(commits×files) in-process)

  **2. health-score: O(N × C × L) cycle filter → O(C × L + N) precompute**

  `applyCyclePenalty` ran `cycles.filter(c => c.includes(name)).length` for **every** node — quadratic in (nodes × cycles × cycle-length). Precompute `Map<pkg, cycleCount>` once during the setup pass, then O(1) lookup per node. Same scores produced; cheaper to compute on graphs with many cycles.

  **3. renderer report: build data once when both formats requested**

  `config.report === true` triggers both JSON and markdown reports. The convenience wrappers `generateJsonReport(data)` and `generateMarkdownReport(data)` each independently called `buildReportData(data)` — same expensive structure built twice. Added pre-built variants `serializeJsonReport(report)` and `formatMarkdownReport(report, criticalPath)` and exported `buildReportData`. Renderer now calls `buildReportData` once and feeds it to both formatters. Old wrappers retained for any external single-format callers (zero API churn).

  Regression-locked: new test asserts `buildReportData` is called exactly 1 time (was 2 before) when both formats are requested.

  No memory leaks found. No behavioral changes — same outputs, same scores, same reports.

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

- [#132](https://github.com/vitus-labs/tools/pull/132) [`fd69af8`](https://github.com/vitus-labs/tools/commit/fd69af88a779007c4697ad77620d7d6dfed18b81) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Audit fixes — three proven issues, each measured and regression-tested.

  **1. atlas: scanner N+1 `statSync` (perf)** — `listDirectories` called `statSync` once per directory entry. Now uses `readdirSync(base, { withFileTypes: true })` and only falls back to `statSync` for symbolic links (which `Dirent.isDirectory()` can't resolve). Measured on a 65-entry workspace: **65 → 5 syscalls (92% fewer)**, identical directory output including symlinked package dirs (regression-tested).

  **2. rolldown: temp-dir leak on error path (resource leak)** — `buildDtsIsolated` removed its `__dts_tmp_*` directory only on the success path. If the DTS build or any post-processing step threw, the temp dir leaked into `lib/` and shipped in the published package (`files: ["lib"]`). Cleanup is now in a `finally` block. Proven by a test that fails on the old code (0 cleanup calls) and passes after.

  **3. rolldown + rollup: drop the `rimraf` dependency** — both packages require Node ≥ 22, where the built-in `fs.rmSync(path, { recursive: true, force: true })` does exactly what `rimraf.sync` did. Removed `rimraf` as a direct dependency from both packages — one fewer runtime dependency and supply-chain surface, zero behavior change.

  No memory leaks were found. Four separately-reported correctness concerns (depth-map inversion, cycle self-loop handling, bundle-size I/O, transitive-size dedup) were investigated and disproven by tracing the actual code — no changes made there.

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
