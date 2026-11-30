import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BIOME_SCHEMA, VERSIONS } from './versions.ts'

const readJson = (rel: string) =>
  JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf-8'))

const root = readJson('../../../package.json')
const lint = readJson('../../lint/package.json')

// `^1.2.3` / `~1.2.3` / `1.2.3` -> `1.2.3`
const base = (range: string) => range.replace(/^[\^~]/, '')

describe('VERSIONS', () => {
  it.each([
    ['typescript', 'typescript'],
    ['vitest', 'vitest'],
    ['vitestCoverage', '@vitest/coverage-v8'],
    ['vite', 'vite'],
    ['react', 'react'],
    ['reactDom', 'react-dom'],
    ['typesReact', '@types/react'],
    ['next', 'next'],
  ] as const)('%s matches the version this repo uses (%s)', (key, dep) => {
    expect(VERSIONS[key]).toBe(`^${base(root.devDependencies[dep])}`)
  })

  it('biome matches the range tools-lint depends on', () => {
    expect(VERSIONS.biome).toBe(lint.dependencies['@biomejs/biome'])
    expect(BIOME_SCHEMA).toBe(
      `https://biomejs.dev/schemas/${base(VERSIONS.biome)}/schema.json`,
    )
  })

  it('tools-* range targets the current major', () => {
    const major = readJson('../package.json').version.split('.')[0]
    expect(VERSIONS.vitusLabs).toBe(`^${major}.0.0`)
  })
})
