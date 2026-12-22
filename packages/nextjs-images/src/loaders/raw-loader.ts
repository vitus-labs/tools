/**
 * Webpack loader that exports the source of a file as a string (`?include`).
 *
 * U+2028 and U+2029 are escaped because JSON allows them inside strings, while
 * JavaScript parsers older than ES2019 treat them as line breaks.
 */
export default function rawLoader(source: string): string {
  const json = JSON.stringify(source)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

  return `export default ${json};`
}
