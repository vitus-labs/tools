import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { style } from './style.ts'

const RED = '\u001B[31mtext\u001B[39m'

describe('style', () => {
  const { argv } = process
  const { isTTY } = process.stdout

  beforeEach(() => {
    process.stdout.isTTY = false
    vi.stubEnv('FORCE_COLOR', undefined)
    vi.stubEnv('NO_COLOR', undefined)
    vi.stubEnv('NODE_DISABLE_COLORS', undefined)
  })

  afterEach(() => {
    process.argv = argv
    process.stdout.isTTY = isTTY
    vi.unstubAllEnvs()
  })

  it('returns plain text when stdout is not a terminal', () => {
    expect(style('red')('text')).toBe('text')
  })

  it('honours FORCE_COLOR without a terminal', () => {
    vi.stubEnv('FORCE_COLOR', '1')
    expect(style('red')('text')).toBe(RED)

    vi.stubEnv('FORCE_COLOR', '0')
    expect(style('red')('text')).toBe('text')
  })

  it('nests several formats in the given order', () => {
    vi.stubEnv('FORCE_COLOR', '1')
    expect(style('bold', 'bgCyan', 'black')(' x ')).toBe(
      '\u001B[1m\u001B[46m\u001B[30m x \u001B[39m\u001B[49m\u001B[22m',
    )
  })

  it('styles text for a terminal, unless NO_COLOR is set', () => {
    process.stdout.isTTY = true
    process.stdout.getColorDepth ??= () => 4
    const depth = vi.spyOn(process.stdout, 'getColorDepth')

    depth.mockReturnValue(4)
    expect(style('red')('text')).toBe(RED)

    // what Node reports for NO_COLOR and for TERM=dumb
    depth.mockReturnValue(1)
    expect(style('red')('text')).toBe('text')
    depth.mockRestore()
  })

  it('supports --color and --no-color, with FORCE_COLOR winning', () => {
    process.argv = ['node', 'cli', '--color']
    expect(style('red')('text')).toBe(RED)

    vi.stubEnv('FORCE_COLOR', '0')
    expect(style('red')('text')).toBe('text')

    process.argv = ['node', 'cli', '--no-color']
    vi.stubEnv('FORCE_COLOR', '1')
    expect(style('red')('text')).toBe(RED)

    vi.stubEnv('FORCE_COLOR', undefined)
    process.stdout.isTTY = true
    expect(style('red')('text')).toBe('text')
  })
})
