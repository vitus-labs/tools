import { styleText } from 'node:util'

/**
 * Style a piece of a console message, only when stdout supports color. The
 * stream options are explicit because Node 22.12 does not check it by default.
 */
const style =
  (format: 'cyan' | 'gray' | 'red' | 'underline') =>
  (text: string): string =>
    styleText(format, text, { stream: process.stdout, validateStream: true })

const cyan = style('cyan')
const gray = style('gray')
const red = style('red')
const underline = style('underline')

const pointer = '\u203A' // › character, replaces figures dependency

const prefix = `${gray('next-optimized-images')} ${red(pointer)}`

/**
 * Output a warning when images should get optimized (prod build) but no optimization
 * package is installed.
 */
const showWarning = (): void =>
  console.log(
    `${prefix} ${red('WARNING!')}
${prefix} ${red('No package found which can optimize images.')}
${prefix} Starting from version ${cyan('2')} of ${cyan(
      'next-optimized-images',
    )}, all optimization is optional and you can choose which ones you want to use.
${prefix} For help during the setup and installation, please read ${underline(
      'https://github.com/vitus-labs/tools#optimization-packages',
    )}

${prefix} If you recently ${cyan(
      'updated from v1 to v2',
    )}, please read ${underline(
      'https://github.com/vitus-labs/tools/tree/main/packages/nextjs-images#readme',
    )}
${prefix} If this is on purpose and you don't want this plugin to optimize the images, set the option ${cyan(
      '`optimizeImages: false`',
    )} to hide this warning.
`,
  )

let turbopackWarningShown = false

/**
 * Output a one-time warning when Next.js runs with Turbopack, which ignores
 * the `webpack` config function this plugin relies on.
 */
const showTurbopackWarning = (): void => {
  if (turbopackWarningShown) return
  turbopackWarningShown = true

  console.log(
    `${prefix} ${red('WARNING!')}
${prefix} Next.js is running with ${cyan('Turbopack')}, which ignores webpack loaders configured by this plugin.
${prefix} Run ${cyan('next build --webpack')} / ${cyan(
      'next dev --webpack',
    )} to enable image optimization.
`,
  )
}

export { showTurbopackWarning, showWarning }
