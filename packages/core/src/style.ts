import { styleText } from 'node:util'

type Format = Extract<Parameters<typeof styleText>[0], string>

/**
 * `--color` / `--no-color` given to one of the CLIs. `FORCE_COLOR` wins over
 * both, so the flags are ignored when it is set.
 */
const getColorFlag = (): boolean | undefined => {
  if (process.env.FORCE_COLOR !== undefined) return undefined
  if (process.argv.includes('--no-color')) return false
  if (process.argv.includes('--color')) return true
  return undefined
}

/**
 * Terminal styling for the build CLIs, e.g. `style('bold', 'red')('Failed')`.
 *
 * Text is styled only when stdout supports color: `NO_COLOR`, `FORCE_COLOR`
 * and piped output are handled by `styleText`, unless `--color` forces it.
 */
const style =
  (...formats: Format[]) =>
  (text: string): string => {
    const flag = getColorFlag()
    if (flag === false) return text

    return styleText(formats, text, { validateStream: flag !== true })
  }

export { style }
