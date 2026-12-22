# Change Log

## 2.10.0

### Minor Changes

- [#259](https://github.com/vitus-labs/tools/pull/259) [`bfe33cb`](https://github.com/vitus-labs/tools/commit/bfe33cb0ebe21834c55f7532ba690746a811e771) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Require Node 24 or newer. CI tests Node 24 and 26. On Node 22, stay on 2.9.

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

## 2.9.1

No changes in this release.

## 2.9.0

### Minor Changes

- [#241](https://github.com/vitus-labs/tools/pull/241) [`185fc05`](https://github.com/vitus-labs/tools/commit/185fc050b2ff3948d565a1b9db2593948cfdf52f) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update runtime dependencies to their latest versions.
  
  - **tools-lint**: `@biomejs/biome` `^2.5.15` → `^2.6.9`, and the published `biome.shared.json` `$schema` now points at the 2.6.9 schema. Biome 2.6 adds new recommended rules (e.g. `lint/correctness/noComponentHookFactories`), so projects extending the shared config may see new diagnostics.
  - **tools-rolldown**: `rolldown` `^1.2.12` → `^1.3.4`, `rolldown-plugin-dts` `^0.28.6` → `^0.30.2` (0.x breaking: the DTS config now uses `dtsOnly` instead of the deprecated `emitDtsOnly`; output is unchanged), `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`. With TypeScript 7.0 the plugin prints a deprecation notice recommending TypeScript 7.1+; declarations are still emitted.
  - **tools-storybook**: `@storybook/addon-designs` `^11.1.4` → `^12.0.0` (major), Storybook packages `^10.6.1` → `^10.6.9`, `@chromatic-com/storybook` `^5.4.0` → `^5.6.0`, `vite` `^8.3.3` → `^8.4.0`.
  - **tools-rollup**: `rollup` `^4.64.0` → `^4.69.1`, `@microsoft/api-extractor` `^7.59.4` → `^7.60.2`, `@rollup/plugin-terser` `^1.0.0` → `^1.0.2`, `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`, `tslib` `^2.8.1` → `^2.9.1`.
  - **tools-atlas**: `commander` `^15.0.0` → `^15.1.0`.
  - **tools-mcp**: `@modelcontextprotocol/sdk` `^1.32.1` → `^1.32.2`, `zod` `~4.6.5` → `~4.6.7`.

## 2.8.0

### Patch Changes

- [#210](https://github.com/vitus-labs/tools/pull/210) [`fc427ac`](https://github.com/vitus-labs/tools/commit/fc427aca7b0d0c75f28e0dba36dd76de10e099b4) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Update dependencies to their latest minor/patch versions
  
  - `rolldown` 1.2.6 -> 1.2.12, `rolldown-plugin-dts` 0.28.2 -> 0.28.6
  - `rollup` 4.63 -> 4.64, `@microsoft/api-extractor` 7.59.0 -> 7.59.4
  - `chalk` 6.0.0 -> 6.0.1
  - `@biomejs/biome` 2.5.10 -> 2.5.15
  - Storybook 10.5 -> 10.6 and related addons, `vite` 8.2 -> 8.3
  - `@modelcontextprotocol/sdk` 1.30 -> 1.32, `zod` 4.4 -> 4.6

## 2.7.1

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

## 2.6.3

## 2.6.2

## 2.6.1

## 2.6.0

### Minor Changes

- [#158](https://github.com/vitus-labs/tools/pull/158) [`10f24a6`](https://github.com/vitus-labs/tools/commit/10f24a65a26c7f4f7e6ec9819ee2420914fdc51d) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Migrate biome config to 2.5 schema. Bumps `@biomejs/biome` devDep to `~2.5.1` and updates the shared `biome.shared.json`.

  **Breaking schema changes addressed:**

  - `$schema` URL bumped 2.4.7 → 2.5.1
  - `linter.rules.recommended: true` → `linter.rules.preset: "recommended"` (the old field is still accepted but deprecated and will be removed in the next major)
  - `nursery.noShadow` rule promoted to `suspicious.noShadow` (same diagnostic, new group — confirmed by `biome explain noShadow`)

  **Same effective lint coverage** as 2.4: 0 errors / 0 warnings on the 142 files this repo lints, identical rule set, identical custom severities. The `biome migrate` CLI was partially useful (bumped the root `$schema`) but didn't touch the shared config (filename match issue) and on a second run injected an unwanted `"root": false` — applied manually instead.

  **For consumers of `@vitus-labs/tools-lint`**: the shipped `biome.shared.json` now uses 2.5 schema syntax (`preset`, no `nursery.noShadow`). Consumers must be on `@biomejs/biome` ≥ 2.5 to use it — biome 2.4 would error on the `preset` key. Hence the minor bump.

## 2.5.0

## 2.4.0

## 2.3.1

## 2.3.0

## 2.2.0

## 2.1.0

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

## 1.15.5

## 1.15.4

## 1.15.3

## 1.15.2

## 1.15.1

## 1.15.0

### Patch Changes

- [`41ac6c5`](https://github.com/vitus-labs/tools/commit/41ac6c5288dec3d1e113db15c2a62a042174f6b4) Thanks [@vitbokisch](https://github.com/vitbokisch)! - **vitest**: Upgrade to vite 8 peer dependency. Plugin types use `unknown[]` for cross-version compatibility.

  **rolldown**: Skip passthrough exports (e.g. `"./package.json": "./package.json"`) and exports without build conditions.

  **all**: Update next 16.1.7, vite 8.0.0. Fix publish script tarball parsing.

## 1.14.0

### Patch Changes

- [`3605125`](https://github.com/vitus-labs/tools/commit/36051255315da3d87a2a6b8d6b7ecd8cb9f718f9) Thanks [@vitbokisch](https://github.com/vitbokisch)! - **rolldown**: Auto-derive build entries from package.json subpath exports (e.g., `"./devtools"`, `"./validation/zod"`). Generates separate `.d.ts` declarations per subpath.

  **vitest**: Export `DEFAULT_COVERAGE_EXCLUDE` and `DEFAULT_COVERAGE_INCLUDE` for `mergeConfig` compatibility. Add `coverageInclude` option.

  **all**: Switch to `workspace:^` protocol, custom publish script with OIDC provenance.

## 1.13.0

### Minor Changes

- [`d76a254`](https://github.com/vitus-labs/tools/commit/d76a2541c1149d88c2d6af50181e502b78c6d1ec) Thanks [@vitbokisch](https://github.com/vitbokisch)! - Add advanced rolldown build options (entries, bundleAll, copyFiles, banner/footer, alias, plugins) for non-library targets like Chrome extensions, CLI tools, and Lambda functions. Replace Lerna with Changesets for versioning and changelog generation.

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.5.2-alpha.1](https://github.com/vitus-labs/tools/compare/v1.5.2-alpha.0...v1.5.2-alpha.1) (2026-02-07)

**Note:** Version bump only for package @vitus-labs/tools-lint

## [1.5.2-alpha.0](https://github.com/vitus-labs/tools/compare/v1.5.1...v1.5.2-alpha.0) (2026-02-06)

**Note:** Version bump only for package @vitus-labs/tools-lint
