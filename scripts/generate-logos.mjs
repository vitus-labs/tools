#!/usr/bin/env node
/**
 * Draws a mark for every package (.github/assets/<package>-{light,dark}.svg)
 * and puts the logo header into the READMEs. Safe to run again: it overwrites
 * the files and replaces the block between the LOGO markers.
 *
 *   bun run logos
 *
 * Same shapes, colours and header as `bun run logos` in vitus-labs/ui-system.
 * The Vitus Labs mark and lockup in .github/assets are copied from there.
 * Rolldown, Vitest, Storybook, Atlas and MCP are also on vitus-labs.com
 * (src/lib/brand.ts in vitus-labs/docs), so change them in both places.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const ASSETS = join(ROOT, '.github', 'assets')
const RAW =
  'https://raw.githubusercontent.com/vitus-labs/tools/main/.github/assets'

const COLORS = {
  light: { fg: '#0A0B0D', accent: '#8FB81E' },
  dark: { fg: '#F1EFE7', accent: '#C8FF3A' },
}

const rect =
  (x, y, w, h, r = 3) =>
  (f) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
const path = (d) => (f) => `<path d="${d}" fill="${f}"/>`
const circle = (x, y, r) => (f) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
const line = (d) => (f) =>
  `<path d="${d}" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="square"/>`
const frame = (f) =>
  `<rect x="22" y="22" width="56" height="56" rx="12" fill="none" stroke="${f}" stroke-width="6"/>`

/** Package folder → shapes in the text colour, then shapes in the accent colour. */
const MARKS = {
  core: [[frame], [rect(41, 41, 18, 18)]],
  typescript: [
    [rect(22, 26, 56, 14), rect(43, 46, 14, 30)],
    [rect(64, 62, 14, 14)],
  ],
  lint: [[rect(22, 28, 56, 11), rect(22, 45, 40, 11)], [rect(22, 62, 24, 11)]],
  rollup: [
    [
      rect(27, 22, 18, 14),
      rect(55, 22, 18, 14),
      path('M22 42 L78 42 L62 62 L38 62 Z'),
    ],
    [rect(38, 68, 24, 10)],
  ],
  rolldown: [
    [
      rect(22, 22, 14, 14),
      rect(43, 22, 14, 14),
      rect(64, 22, 14, 14),
      path('M22 42 L78 42 L62 62 L38 62 Z'),
    ],
    [rect(38, 68, 24, 10)],
  ],
  vitest: [
    [path('M20 50 L32 38 L46 52 L68 26 L80 38 L46 76 Z')],
    [circle(74, 68, 7)],
  ],
  storybook: [
    [rect(26, 20, 48, 60, 4)],
    [path('M54 20 L66 20 L66 46 L60 40 L54 46 Z')],
  ],
  nextjs: [[rect(22, 26, 14, 48)], [path('M44 26 L80 50 L44 74 Z')]],
  'nextjs-images': [
    [frame, path('M32 68 L45 48 L55 60 L61 53 L70 68 Z')],
    [circle(61, 38, 6)],
  ],
  atlas: [
    [
      line('M50 30 L28 70'),
      line('M50 30 L72 70'),
      circle(50, 28, 11),
      circle(27, 72, 11),
    ],
    [circle(73, 72, 11)],
  ],
  mcp: [
    [
      rect(36, 16, 7, 16, 2),
      rect(57, 16, 7, 16, 2),
      path('M24 36 L76 36 L68 60 L32 60 Z'),
    ],
    [rect(46, 64, 8, 20, 2)],
  ],
  favicon: [
    [rect(18, 32, 36, 36, 8), rect(61, 46, 22, 22, 5)],
    [rect(61, 32, 9, 9, 2)],
  ],
}

const packages = readdirSync(join(ROOT, 'packages'))
const missing = packages.filter((p) => !MARKS[p])
if (missing.length) throw new Error(`No mark for: ${missing.join(', ')}`)

const picture = (base, alt, height, indent) =>
  [
    '<picture>',
    `  <source media="(prefers-color-scheme: dark)" srcset="${base}-dark.svg">`,
    `  <img alt="${alt}" src="${base}-light.svg" height="${height}">`,
    '</picture>',
  ]
    .map((l) => indent + l)
    .join('\n')

const BEGIN = '<!-- LOGO:BEGIN -->'
const END = '<!-- LOGO:END -->'
const header = (inner) =>
  `${BEGIN}\n<div align="center">\n${inner}\n</div>\n${END}`

const putHeader = (file, block) => {
  const text = readFileSync(file, 'utf8')
  const rest = text.includes(BEGIN)
    ? text.slice(text.indexOf(END) + END.length)
    : `\n\n${text}`
  writeFileSync(file, block + rest)
}

for (const name of packages) {
  const [shapes, accents] = MARKS[name]
  for (const [mode, { fg, accent }] of Object.entries(COLORS)) {
    const body = [
      ...shapes.map((s) => s(fg)),
      ...accents.map((s) => s(accent)),
    ].join('')
    writeFileSync(
      join(ASSETS, `${name}-${mode}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200" role="img" aria-label="@vitus-labs/tools-${name}">${body}</svg>\n`,
    )
  }
  putHeader(
    join(ROOT, 'packages', name, 'README.md'),
    header(
      [
        '  <a href="https://vitus-labs.com">',
        picture(`${RAW}/vitus-labs-mark`, 'vitus·labs', 64, '    '),
        '  </a>',
        '  &nbsp;&nbsp;&nbsp;&nbsp;',
        picture(`${RAW}/${name}`, `@vitus-labs/tools-${name}`, 64, '  '),
      ].join('\n'),
    ),
  )
}
putHeader(
  join(ROOT, 'README.md'),
  header(picture('./.github/assets/vitus-labs-lockup', 'vitus·labs', 80, '  ')),
)
console.log(`${packages.length} marks and ${packages.length + 1} READMEs`)
