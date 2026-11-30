import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  mockNodeResolve,
  mockReplace,
  mockTerser,
  mockTypescript,
  mockApiExtractor,
  mockFilesize,
  mockVisualizer,
  mockConfig,
  mockPKG,
} = vi.hoisted(() => ({
  mockNodeResolve: vi.fn(() => ({ name: 'mock-resolve' })),
  mockReplace: vi.fn(() => ({ name: 'mock-replace' })),
  mockTerser: vi.fn(() => ({ name: 'mock-terser' })),
  mockTypescript: vi.fn(() => ({ name: 'mock-typescript' })),
  mockApiExtractor: vi.fn(() => ({ name: 'mock-api-extractor' })),
  mockFilesize: vi.fn(() => ({ name: 'mock-filesize' })),
  mockVisualizer: vi.fn(() => ({ name: 'mock-visualizer' })),
  mockConfig: {
    sourceDir: 'src',
    outputDir: 'lib',
    typesDir: 'lib/types',
    extensions: ['.ts', '.tsx', '.js'],
    typescript: true,
    replaceGlobals: true,
    visualise: { template: 'network', gzipSize: true, outputDir: 'analysis' },
    filesize: true,
    include: ['src'],
    exclude: ['node_modules/**'],
    external: ['react/jsx-runtime'],
    globals: { React: 'react' },
  } as Record<string, any>,
  mockPKG: {
    name: '@test/pkg',
    version: '1.0.0',
    bundleName: 'testPkg',
    externalDependencies: ['react'],
  } as Record<string, any>,
}))

vi.mock('@rollup/plugin-node-resolve', () => ({
  nodeResolve: mockNodeResolve,
}))
vi.mock('rollup-plugin-api-extractor', () => ({
  apiExtractor: mockApiExtractor,
}))
vi.mock('rollup-plugin-visualizer', () => ({ visualizer: mockVisualizer }))

// CJS plugins are loaded via createRequire — dispatch on package name.
vi.mock('node:module', () => ({
  createRequire: vi.fn(
    () => (id: string) =>
      ({
        'rollup-plugin-typescript2': mockTypescript,
        '@rollup/plugin-replace': mockReplace,
        '@rollup/plugin-terser': mockTerser,
        'ts-patch/compiler': {},
      })[id] ?? {},
  ),
}))

vi.mock('@vitus-labs/tools-core', () => ({
  filesize: mockFilesize,
  swapGlobals: (globals: Record<string, string>) =>
    Object.fromEntries(Object.entries(globals).map(([k, v]) => [v, k])),
  expandExternal: (id: string | RegExp): string | RegExp => {
    if (id instanceof RegExp) return id
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`^${escaped}(\\/|$)`)
  },
}))

vi.mock('../config/index.ts', () => ({
  CONFIG: mockConfig,
  PKG: mockPKG,
  PLATFORMS: ['browser', 'node', 'web', 'native'],
}))

import rollupConfig from './config.ts'

const defaultConfig = { ...mockConfig }
const defaultPKG = { ...mockPKG }

const matchesExternal = (
  externals: (string | RegExp)[] | undefined,
  id: string,
): boolean =>
  (externals ?? []).some((e) => (typeof e === 'string' ? e === id : e.test(id)))

describe('rollupConfig', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.assign(mockConfig, defaultConfig)
    Object.assign(mockPKG, defaultPKG)
  })

  it('should create a valid ES module build config', () => {
    const config = rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(config.input).toBe('src')
    expect(config.output.file).toBe('lib/index.js')
    expect(config.output.format).toBe('es')
    expect(config.output.sourcemap).toBe(true)
    expect(matchesExternal(config.external, 'react')).toBe(true)
    expect(matchesExternal(config.external, 'react/jsx-runtime')).toBe(true)
    expect(matchesExternal(config.external, 'react/jsx-dev-runtime')).toBe(true)
  })

  it('should set named exports for CJS format', () => {
    const config = rollupConfig({
      file: 'lib/index.cjs',
      format: 'cjs',
      env: 'development',
      platform: 'universal',
    })

    expect(config.output.exports).toBe('named')
  })

  it('should set name for UMD format', () => {
    const config = rollupConfig({
      file: 'lib/index.umd.js',
      format: 'umd',
      env: 'development',
      platform: 'universal',
    })

    expect(config.output.name).toBe('testPkg')
    expect(config.output.exports).toBe('named')
  })

  it('should not set name for ES format', () => {
    const config = rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(config.output.name).toBeUndefined()
    expect(config.output.exports).toBeUndefined()
  })

  it('should add platform-specific extensions for known platforms', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'browser',
    })

    expect(mockNodeResolve).toHaveBeenCalledWith(
      expect.objectContaining({
        browser: true,
        extensions: expect.arrayContaining(['.browser.ts']),
      }),
    )
  })

  it('should not add platform extensions for unknown platforms', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockNodeResolve).toHaveBeenCalledWith(
      expect.objectContaining({
        browser: false,
        extensions: expect.not.arrayContaining(['.universal.ts']),
      }),
    )
  })

  it('should add typescript plugin when enabled', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockTypescript).toHaveBeenCalled()
  })

  it('should add apiExtractor when typesFilePath is provided', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
      typesFilePath: './lib/index.d.ts',
    })

    expect(mockApiExtractor).toHaveBeenCalled()
  })

  it('should add replace plugin when replaceGlobals is true', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'node',
    })

    expect(mockReplace).toHaveBeenCalledWith(
      expect.objectContaining({
        preventAssignment: true,
        values: expect.objectContaining({
          __VERSION__: '"1.0.0"',
          __NODE__: 'true',
        }),
      }),
    )
  })

  it('should declare every injected platform global in global/index.d.ts', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'node',
    })
    const [options] = mockReplace.mock.calls.at(-1) as [
      { values: Record<string, string> },
    ]
    const { values } = options
    const dts = readFileSync(
      new URL('../../global/index.d.ts', import.meta.url),
      'utf8',
    )
    const injected = Object.keys(values).filter((k) => k.startsWith('__'))

    expect(injected).toContain('__VERSION__')
    for (const key of injected) {
      expect(dts).toMatch(new RegExp(`const ${key}:`))
    }
  })

  it('should add process.env.NODE_ENV for production', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'production',
      platform: 'universal',
    })

    expect(mockReplace).toHaveBeenCalledWith(
      expect.objectContaining({
        values: expect.objectContaining({
          'process.env.NODE_ENV': '"production"',
        }),
      }),
    )
  })

  it('should add terser for production builds', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'production',
      platform: 'universal',
    })

    expect(mockTerser).toHaveBeenCalled()
  })

  it('should not add terser for development builds', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockTerser).not.toHaveBeenCalled()
  })

  it('should skip replace plugin when replaceGlobals is false', () => {
    mockConfig.replaceGlobals = false

    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockReplace).not.toHaveBeenCalled()
  })

  it('should skip typescript plugin when disabled', () => {
    mockConfig.typescript = false

    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockTypescript).not.toHaveBeenCalled()
  })

  it('should skip visualizer when visualise is false', () => {
    mockConfig.visualise = false

    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockVisualizer).not.toHaveBeenCalled()
  })

  it('should skip filesize when disabled', () => {
    mockConfig.filesize = false

    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockFilesize).not.toHaveBeenCalled()
  })

  it('should swap globals in output', () => {
    const config = rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(config.output.globals).toEqual({ react: 'React' })
  })

  it('resolves api-extractor untrimmed path under the project folder', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
      typesFilePath: './lib/index.d.ts',
    })

    expect(
      mockApiExtractor.mock.calls[0][0].configuration.dtsRollup
        .untrimmedFilePath,
    ).toBe('<projectFolder>/lib/index.d.ts')
  })

  it('keeps visualizer output relative for bare file names', () => {
    rollupConfig({
      file: 'index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockVisualizer.mock.calls[0][0].filename).toBe(
      'analysis/index.js.html',
    )
  })

  it('places visualizer output next to nested files', () => {
    rollupConfig({
      file: 'lib/index.js',
      format: 'es',
      env: 'development',
      platform: 'universal',
    })

    expect(mockVisualizer.mock.calls[0][0].filename).toBe(
      'lib/analysis/index.js.html',
    )
  })
})
