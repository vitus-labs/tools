---
"@vitus-labs/tools-atlas": patch
"@vitus-labs/tools-lint": minor
"@vitus-labs/tools-mcp": patch
"@vitus-labs/tools-rolldown": minor
"@vitus-labs/tools-rollup": patch
"@vitus-labs/tools-storybook": minor
---

Update runtime dependencies to their latest versions.

- **tools-lint**: `@biomejs/biome` `^2.5.15` → `^2.6.9`, and the published `biome.shared.json` `$schema` now points at the 2.6.9 schema. Biome 2.6 adds new recommended rules (e.g. `lint/correctness/noComponentHookFactories`), so projects extending the shared config may see new diagnostics.
- **tools-rolldown**: `rolldown` `^1.2.12` → `^1.3.4`, `rolldown-plugin-dts` `^0.28.6` → `^0.30.2` (0.x breaking: the DTS config now uses `dtsOnly` instead of the deprecated `emitDtsOnly`; output is unchanged), `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`. With TypeScript 7.0 the plugin prints a deprecation notice recommending TypeScript 7.1+; declarations are still emitted.
- **tools-storybook**: `@storybook/addon-designs` `^11.1.4` → `^12.0.0` (major), Storybook packages `^10.6.1` → `^10.6.9`, `@chromatic-com/storybook` `^5.4.0` → `^5.6.0`, `vite` `^8.3.3` → `^8.4.0`.
- **tools-rollup**: `rollup` `^4.64.0` → `^4.69.1`, `@microsoft/api-extractor` `^7.59.4` → `^7.60.2`, `@rollup/plugin-terser` `^1.0.0` → `^1.0.2`, `rollup-plugin-visualizer` `^7.1.1` → `^7.3.0`, `tslib` `^2.8.1` → `^2.9.1`.
- **tools-atlas**: `commander` `^15.0.0` → `^15.1.0`.
- **tools-mcp**: `@modelcontextprotocol/sdk` `^1.32.1` → `^1.32.2`, `zod` `~4.6.5` → `~4.6.7`.
