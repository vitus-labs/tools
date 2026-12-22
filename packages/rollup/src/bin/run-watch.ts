#!/usr/bin/env node
import { style } from '@vitus-labs/tools-core'
import { watch } from 'rollup'
import { PKG } from '../config/index.ts'
import { createBuildPipeline, config as rollupConfig } from '../rollup/index.ts'

const { log } = console
const allBuilds = createBuildPipeline()

const badge = style('bold', 'bgCyan', 'black')
const dim = style('dim')
const bold = style('bold')
const green = style('green')
const red = style('red')

const watchConfigs = allBuilds.map((item: Record<string, any>) => {
  const { output, ...input } = rollupConfig(item)
  return { ...input, output }
})

log(`\n${badge(' rollup ')} ${bold(PKG.name || '')} ${dim('watch mode')}\n`)

const watcher = watch(watchConfigs as any)

watcher.on('event', (event) => {
  switch (event.code) {
    case 'START':
      log(dim('Rebuilding...'))
      break
    case 'BUNDLE_END':
      log(
        `  ${green('+')} ${dim(event.output.join(', '))} ${dim(`(${event.duration}ms)`)}`,
      )
      event.result.close()
      break
    case 'END':
      log(`${green('Ready')} ${dim('- waiting for changes...')}\n`)
      break
    case 'ERROR':
      log(`\n${red('Error')} ${event.error.message || event.error}\n`)
      if ('frame' in event.error && event.error.frame) {
        log(dim(String(event.error.frame)))
      }
      event.result?.close()
      break
  }
})

process.on('SIGINT', () => {
  log(dim('\nStopping...\n'))
  watcher.close().finally(() => process.exit(0))
})
