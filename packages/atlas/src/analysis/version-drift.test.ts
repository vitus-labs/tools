import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { DepGraph } from '../types.ts'
import { detectVersionDrift } from './version-drift.ts'

let tmpDir: string

const writePkg = (dir: string, pkg: Record<string, unknown>) => {
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg))
}

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), 'atlas-drift-'))
})

afterEach(() => {
  rmSync(tmpDir, { recursive: true, force: true })
})

describe('detectVersionDrift', () => {
  it('should detect version drift for external deps', () => {
    const dirA = join(tmpDir, 'a')
    const dirB = join(tmpDir, 'b')
    writePkg(dirA, {
      name: '@s/a',
      dependencies: { typescript: '^5.8.0' },
    })
    writePkg(dirB, {
      name: '@s/b',
      dependencies: { typescript: '^5.9.3' },
    })

    const graph: DepGraph = {
      nodes: [
        { name: '@s/a', version: '1.0.0', path: dirA, private: false },
        { name: '@s/b', version: '1.0.0', path: dirB, private: false },
      ],
      edges: [],
    }

    const result = detectVersionDrift(graph)
    expect(result.hasDrifts).toBe(true)
    expect(result.drifts).toHaveLength(1)
    expect(result.drifts[0]?.dependency).toBe('typescript')
  })

  it('should not flag aligned versions', () => {
    const dirA = join(tmpDir, 'a')
    const dirB = join(tmpDir, 'b')
    writePkg(dirA, {
      name: '@s/a',
      dependencies: { typescript: '^5.9.3' },
    })
    writePkg(dirB, {
      name: '@s/b',
      dependencies: { typescript: '^5.9.3' },
    })

    const graph: DepGraph = {
      nodes: [
        { name: '@s/a', version: '1.0.0', path: dirA, private: false },
        { name: '@s/b', version: '1.0.0', path: dirB, private: false },
      ],
      edges: [],
    }

    const result = detectVersionDrift(graph)
    expect(result.hasDrifts).toBe(false)
  })

  it('should skip internal workspace deps', () => {
    const dirA = join(tmpDir, 'a')
    const dirB = join(tmpDir, 'b')
    writePkg(dirA, {
      name: '@s/a',
      dependencies: { '@s/b': '1.0.0' },
    })
    writePkg(dirB, {
      name: '@s/b',
      dependencies: { '@s/a': '2.0.0' },
    })

    const graph: DepGraph = {
      nodes: [
        { name: '@s/a', version: '1.0.0', path: dirA, private: false },
        { name: '@s/b', version: '1.0.0', path: dirB, private: false },
      ],
      edges: [],
    }

    const result = detectVersionDrift(graph)
    expect(result.hasDrifts).toBe(false)
  })

  const graphOf = (...names: string[]): DepGraph => ({
    nodes: names.map((name) => ({
      name: `@s/${name}`,
      version: '1.0.0',
      path: join(tmpDir, name),
      private: false,
    })),
    edges: [],
  })

  it('should compare dependencies and devDependencies across packages', () => {
    writePkg(join(tmpDir, 'a'), {
      name: '@s/a',
      dependencies: { react: '^18.0.0' },
    })
    writePkg(join(tmpDir, 'b'), {
      name: '@s/b',
      devDependencies: { react: '^19.0.0' },
    })

    const result = detectVersionDrift(graphOf('a', 'b'))
    expect(result.drifts).toEqual([
      {
        dependency: 'react',
        kind: 'install',
        versions: { '^18.0.0': ['@s/a'], '^19.0.0': ['@s/b'] },
      },
    ])
  })

  it("should not compare a package's own dev pin with its own peer range", () => {
    writePkg(join(tmpDir, 'a'), {
      name: '@s/a',
      devDependencies: { '@emotion/react': '^11.14.0' },
      peerDependencies: { '@emotion/react': '>= 11' },
    })

    expect(detectVersionDrift(graphOf('a')).hasDrifts).toBe(false)
  })

  it('should not compare install specs with peer ranges across packages', () => {
    writePkg(join(tmpDir, 'a'), {
      name: '@s/a',
      dependencies: { react: '^19.2.0' },
    })
    writePkg(join(tmpDir, 'b'), {
      name: '@s/b',
      peerDependencies: { react: '>= 18' },
    })

    expect(detectVersionDrift(graphOf('a', 'b')).hasDrifts).toBe(false)
  })

  it('should flag peer ranges that differ across packages as peer drift', () => {
    writePkg(join(tmpDir, 'a'), {
      name: '@s/a',
      devDependencies: { react: '^19.2.0' },
      peerDependencies: { react: '>= 18' },
    })
    writePkg(join(tmpDir, 'b'), {
      name: '@s/b',
      devDependencies: { react: '^19.2.0' },
      peerDependencies: { react: '>= 19' },
    })

    expect(detectVersionDrift(graphOf('a', 'b')).drifts).toEqual([
      {
        dependency: 'react',
        kind: 'peer',
        versions: { '>= 18': ['@s/a'], '>= 19': ['@s/b'] },
      },
    ])
  })
})

describe('detectVersionDrift — parsed manifests', () => {
  it('reuses manifests parsed by the scanner instead of re-reading', async () => {
    const { manifests } = await import('../scanner/manifests.ts')
    const mk = (name: string, v: string) => {
      const n = {
        name,
        version: '1.0.0',
        path: join(tmpDir, 'does-not-exist', name),
        private: false,
      }
      manifests.set(n, { name, dependencies: { react: v } })
      return n
    }
    const graph: DepGraph = {
      nodes: [mk('a', '^18'), mk('b', '^19')],
      edges: [],
    }
    expect(detectVersionDrift(graph).hasDrifts).toBe(true)
  })
})
