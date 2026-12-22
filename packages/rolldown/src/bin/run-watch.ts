#!/usr/bin/env node
import { style } from '@vitus-labs/tools-core'
import { watch } from 'rolldown'
import { PKG } from '../config/index.ts'
import {
  createBuildPipeline,
  config as rolldownConfig,
} from '../rolldown/index.ts'

const { log } = console
const allBuilds = createBuildPipeline()

const badge = style('bold', 'bgCyan', 'black')
const label = (text: string) => badge(` ${text} `)
const dim = style('dim')
const bold = style('bold')
const green = style('green')
const red = style('red')

const watchConfigs = allBuilds.map((item: Record<string, any>) => {
  const { output, ...input } = rolldownConfig(item)
  return { ...input, output }
})

log(`\n${label('rolldown')} ${bold(PKG.name || '')} ${dim('watch mode')}\n`)
log(dim('Waiting for changes...\n'))

const watcher = watch(watchConfigs)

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
      break
  }
})

process.on('SIGINT', () => {
  log(dim('\nStopping...\n'))
  watcher.close()
  process.exit(0)
})
