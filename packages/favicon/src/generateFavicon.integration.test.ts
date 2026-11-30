import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Real `favicons` (the installed v7), real baseConfig, real filesystem. Only
// the user-config layer of @vitus-labs/tools-core is replaced. Regression:
// the built-in `platforms` defaults enabled `coast` / `firefox`, which
// favicons v7 rejects with `Unsupported platform ...`.

// 1x1 transparent PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)

const withUserConfig = (userConfig: Record<string, any>) =>
  vi.doMock('@vitus-labs/tools-core', async (importOriginal) => {
    const actual = await importOriginal<any>()
    return {
      ...actual,
      VL_CONFIG: () => ({
        merge: (defaults: any) => ({ config: { ...defaults, ...userConfig } }),
      }),
    }
  })

describe('generateFavicons with the installed favicons', () => {
  let dir: string

  beforeEach(() => {
    vi.resetModules()
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vl-favicon-'))
    fs.writeFileSync(path.join(dir, 'logo.png'), PNG)
  })

  afterEach(() => {
    vi.doUnmock('@vitus-labs/tools-core')
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it('generates icons with the default platforms', async () => {
    withUserConfig({
      icons: [
        { input: path.join(dir, 'logo.png'), output: path.join(dir, 'out') },
      ],
    })
    const { generateFavicons } = await import('./generateFavicon.ts')

    await expect(generateFavicons()).resolves.toBeUndefined()
    expect(fs.readdirSync(path.join(dir, 'out'))).toContain('favicon.ico')
  }, 30_000)

  it('ignores an explicit coast / firefox opt-in with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    withUserConfig({
      icons: [
        { input: path.join(dir, 'logo.png'), output: path.join(dir, 'out') },
      ],
      platforms: { favicons: true, coast: true, firefox: { offset: 5 } },
    })
    const { generateFavicons } = await import('./generateFavicon.ts')

    await expect(generateFavicons()).resolves.toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('platforms.coast'),
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('platforms.firefox'),
    )
    warn.mockRestore()
  }, 30_000)
})
