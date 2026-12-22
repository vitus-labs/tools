import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { showWarning } from './migrater.ts'

const ESC = '\u001B'

describe('warnings', () => {
  const { isTTY } = process.stdout
  let log: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    process.stdout.isTTY = false
    vi.stubEnv('FORCE_COLOR', undefined)
    log = vi.spyOn(console, 'log').mockImplementation(() => {
      // suppress console output during test
    })
  })

  afterEach(() => {
    process.stdout.isTTY = isTTY
    vi.unstubAllEnvs()
    vi.resetModules()
    log.mockRestore()
  })

  it('explains that no optimization package is installed, without color codes when piped', () => {
    showWarning()

    expect(log).toHaveBeenCalledOnce()
    const text = String(log.mock.calls[0]?.[0])
    expect(text).not.toContain(ESC)
    expect(text.split('\n').slice(0, 3)).toEqual([
      'next-optimized-images › WARNING!',
      'next-optimized-images › No package found which can optimize images.',
      'next-optimized-images › Starting from version 2 of next-optimized-images, all optimization is optional and you can choose which ones you want to use.',
    ])
  })

  it('warns about Turbopack once, in color when forced', async () => {
    vi.stubEnv('FORCE_COLOR', '1')
    const { showTurbopackWarning } = await import('./migrater.ts?color')

    showTurbopackWarning()
    showTurbopackWarning()

    expect(log).toHaveBeenCalledOnce()
    const text = String(log.mock.calls[0]?.[0])
    expect(text).toContain(
      `${ESC}[90mnext-optimized-images${ESC}[39m ${ESC}[31m›${ESC}[39m ${ESC}[31mWARNING!${ESC}[39m`,
    )
    expect(text).toContain(`${ESC}[36mnext build --webpack${ESC}[39m`)
  })
})
