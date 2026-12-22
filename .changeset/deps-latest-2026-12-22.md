---
"@vitus-labs/tools-core": patch
"@vitus-labs/tools-lint": patch
"@vitus-labs/tools-mcp": patch
"@vitus-labs/tools-nextjs-images": patch
"@vitus-labs/tools-rolldown": patch
"@vitus-labs/tools-rollup": patch
"@vitus-labs/tools-storybook": patch
---

Update dependencies to their latest versions and drop runtime dependencies that Node or a few local lines replace.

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
