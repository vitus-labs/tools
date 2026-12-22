/**
 * Dependency ranges written into scaffolded / augmented projects.
 * Keep in sync with the ranges used by the packages in this repo
 * (versions.test.ts checks them against the root package.json and
 * tools-lint's biome dependency).
 */
const VERSIONS = {
  /** Range for every `@vitus-labs/tools-*` package (current published major) */
  vitusLabs: '^2.0.0',
  /** Scaffolds build with tools-rolldown / Next, both TS 7 compatible (tools-rollup needs TS 5/6) */
  typescript: '^7.1.2',
  vitest: '^5.1.2',
  vitestCoverage: '^5.1.2',
  /** Peer of `@vitus-labs/tools-vitest` */
  vite: '^8.4.5',
  /** Same range tools-lint depends on */
  biome: '^2.6.11',
  react: '^19.3.1',
  reactDom: '^19.3.1',
  typesReact: '^19.3.4',
  next: '^16.5.3',
} as const

const BIOME_SCHEMA = 'https://biomejs.dev/schemas/2.6.11/schema.json'

export { BIOME_SCHEMA, VERSIONS }
