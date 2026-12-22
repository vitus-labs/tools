import { describe, expect, it } from 'vitest'
import rawLoader from './raw-loader.ts'

describe('rawLoader', () => {
  it('exports the source as the default export', () => {
    expect(rawLoader('<svg id="a">\n</svg>')).toBe(
      'export default "<svg id=\\"a\\">\\n</svg>";',
    )
  })

  it('escapes the line separators that JSON leaves alone', () => {
    expect(rawLoader('a\u2028b\u2029c')).toBe(
      'export default "a\\u2028b\\u2029c";',
    )
  })

  it('round-trips the source', async () => {
    const source = '\\ \' " ` \t \u2028 é 🎉 </script>'
    const url = `data:text/javascript,${encodeURIComponent(rawLoader(source))}`
    const mod = await import(/* @vite-ignore */ url)

    expect(mod.default).toBe(source)
  })
})
