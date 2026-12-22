import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import apiExtractor from './apiExtractor.ts'

const cwd = process.cwd()

describe('apiExtractor', () => {
  let dir: string

  const write = (file: string, content: string | object) => {
    const target = join(dir, file)
    mkdirSync(join(target, '..'), { recursive: true })
    writeFileSync(
      target,
      typeof content === 'string' ? content : JSON.stringify(content),
    )
  }

  const run = (watchMode = false) => {
    const context = {
      meta: { watchMode },
      warn: vi.fn(),
      error: vi.fn((message: string) => {
        throw new Error(message)
      }),
    }
    const plugin = apiExtractor({
      mainEntryPointFilePath: '<projectFolder>/lib/types/index.d.ts',
      projectFolder: dir,
      compiler: {
        tsconfigFilePath: '<projectFolder>/tsconfig.json',
        skipLibCheck: true,
      },
      dtsRollup: {
        enabled: true,
        untrimmedFilePath: '<projectFolder>/lib/index.d.ts',
      },
    })
    const writeBundle = plugin.writeBundle as (this: unknown) => void
    return { context, build: () => writeBundle.call(context) }
  }

  beforeEach(() => {
    dir = realpathSync(mkdtempSync(join(tmpdir(), 'vl-api-extractor-')))
    process.chdir(dir)
    write('package.json', { name: 'fixture', version: '1.0.0' })
    write('tsconfig.json', {
      compilerOptions: { module: 'esnext', moduleResolution: 'bundler' },
      include: ['lib/types'],
    })
    write('lib/types/options.d.ts', 'export interface Options { a: string }\n')
    write(
      'lib/types/index.d.ts',
      "import type { Options } from './options'\nexport type { Options }\nexport declare const run: (options: Options) => void\n",
    )
  })

  afterEach(() => {
    process.chdir(cwd)
    rmSync(dir, { recursive: true, force: true })
  })

  it('rolls the declarations up into one file', () => {
    const { context, build } = run()
    build()

    const types = readFileSync(join(dir, 'lib/index.d.ts'), 'utf8')
    expect(types).toContain('export declare interface Options')
    expect(types).toContain('export declare const run')
    expect(types).not.toContain('./options')
    expect(context.warn).not.toHaveBeenCalled()
  })

  it('leaves empty folders of the project alone', () => {
    mkdirSync(join(dir, 'empty/nested'), { recursive: true })
    run().build()

    expect(existsSync(join(dir, 'empty/nested'))).toBe(true)
  })

  // The project config is optional; without it API Extractor reports nothing.
  const writeProblem = (logLevel: 'warning' | 'error') => {
    write(
      'lib/types/index.d.ts',
      "import type { Options } from './options'\nexport declare const run: (options: Options) => void\n",
    )
    write('config/api-extractor.json', {
      mainEntryPointFilePath: '<projectFolder>/overridden-by-the-plugin.d.ts',
      apiReport: { enabled: false },
      docModel: { enabled: false },
      dtsRollup: { enabled: false },
      messages: {
        extractorMessageReporting: {
          'ae-forgotten-export': { logLevel },
          'ae-missing-release-tag': { logLevel: 'none' },
        },
      },
    })
  }

  it('merges config/api-extractor.json and reports problems as Rollup warnings', () => {
    writeProblem('warning')
    const { context, build } = run()
    build()

    const messages = context.warn.mock.calls.map(([message]) => message)
    expect(messages).toContainEqual(
      expect.stringMatching(
        /\/lib\/types\/index\.d\.ts:2:\d+ - \(ae-forgotten-export\) The symbol "Options" needs to be exported/,
      ),
    )
    expect(messages.at(-1)).toBe('API Extractor completed with 1 warnings')
    expect(existsSync(join(dir, 'lib/index.d.ts'))).toBe(true)
  })

  it('does not fail on warnings in watch mode', () => {
    writeProblem('warning')
    const { context, build } = run(true)
    build()

    expect(context.warn).toHaveBeenCalledOnce()
    expect(context.warn).not.toHaveBeenCalledWith(
      expect.stringContaining('API Extractor completed'),
    )
  })

  it('fails the build on errors', () => {
    writeProblem('error')

    expect(() => run().build()).toThrow(/ae-forgotten-export/)
  })
})
