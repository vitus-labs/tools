import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import type { ExtractorMessage, IConfigFile } from '@microsoft/api-extractor'
import type { Plugin, PluginContext } from 'rollup'

const require = createRequire(import.meta.url)

// API Extractor ships its own TypeScript compiler, so it is loaded only when
// declarations are really rolled up.
const loadApiExtractor = (): typeof import('@microsoft/api-extractor') =>
  require('@microsoft/api-extractor')

/** Optional project config; the options passed to the plugin win over it. */
const PROJECT_CONFIG_FILE = 'config/api-extractor.json'

/** Route API Extractor messages through Rollup instead of its own console output. */
const reportMessage = (
  context: PluginContext,
  message: ExtractorMessage,
): void => {
  message.handled = true

  const { category, logLevel } = message
  const isProblem = logLevel === 'error' || logLevel === 'warning'
  if (logLevel === 'none' || (category === 'console' && !isProblem)) return

  const text = message.formatMessageWithLocation(undefined)
  if (logLevel === 'error') context.error(text)
  context.warn(text)
}

/** Rolls the emitted declarations up into a single `.d.ts` file. */
const apiExtractor = (configuration: IConfigFile): Plugin => ({
  name: 'api-extractor',
  writeBundle() {
    const { Extractor, ExtractorConfig } = loadApiExtractor()
    const projectConfig = resolve(PROJECT_CONFIG_FILE)

    const { succeeded, errorCount, warningCount } = Extractor.invoke(
      ExtractorConfig.prepare({
        configObject: {
          ...(existsSync(projectConfig) &&
            ExtractorConfig.loadFile(projectConfig)),
          ...configuration,
        },
        configObjectFullPath: undefined,
        packageJsonFullPath: resolve('package.json'),
      }),
      {
        localBuild: this.meta.watchMode,
        messageCallback: (message) => reportMessage(this, message),
      },
    )

    if (succeeded) return
    if (errorCount > 0) {
      this.error(
        `API Extractor completed with ${errorCount} errors and ${warningCount} warnings`,
      )
    }
    this.warn(`API Extractor completed with ${warningCount} warnings`)
  },
})

export default apiExtractor
