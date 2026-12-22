import { rmSync } from 'node:fs'
import { style } from '@vitus-labs/tools-core'
import { rollup } from 'rollup'
import { CONFIG } from '../config/index.ts'
import { createBuildPipeline, config as rollupConfig } from '../rollup/index.ts'

const { log } = console
const allBuilds = createBuildPipeline()
const allBuildsCount = allBuilds.length

const step = style('bold', 'bgBlue', 'black')
const errorBadge = style('bold', 'bgRed', 'white')
const blue = style('blue')
const gray = style('gray')
const green = style('green')
const red = style('red')

const MODULE_TYPES: Record<string, string> = {
  cjs: 'CommonJS',
  es: 'ES Module',
  umd: 'UMD module',
}

// --------------------------------------------------------
// BUILD rollup
// --------------------------------------------------------
async function build({
  inputOptions,
  outputOptions,
}: {
  inputOptions: any
  outputOptions: any
}) {
  const bundle = await rollup(inputOptions)

  await bundle.write(outputOptions)
}

// --------------------------------------------------------
// SERIALIZE ALL BUILDS
// --------------------------------------------------------
const createBuilds = async () => {
  let p = Promise.resolve() // Q() in q

  // serialize builds
  allBuilds.forEach((item, i) => {
    const { output, ...input } = rollupConfig(item)
    const type = output.format

    p = p.then(() => {
      log(
        green(`🚧  Creating a build ${i + 1}/${allBuildsCount}`),
        gray(`(format: ${MODULE_TYPES[type]})`),
      )

      return build({ inputOptions: input, outputOptions: output }).catch(
        (e) => {
          log(
            `${errorBadge('⚠️ ERROR')} ${red(
              `Build ${i + 1}/${allBuildsCount} failed`,
            )}`,
          )
          log(gray(`  Format: ${MODULE_TYPES[type]}`))
          log(gray(`  File:   ${output.file}`))
          log(e)
          throw e
        },
      )
    })
  })

  return p
}

const runBuild = async () => {
  // --------------------------------------------------------
  // (1) delete build folder first
  // --------------------------------------------------------
  log(`${step('[1/4]')} ${blue('✂️  Cleaning up old build folder...')}`)

  rmSync(`${process.cwd()}/${CONFIG.outputDir}`, {
    recursive: true,
    force: true,
  })

  log(`${step('[2/4]')} ${blue('☑️  Old build removed')}`)

  // --------------------------------------------------------
  // (2) build
  // --------------------------------------------------------
  log(
    `${step('[3/4]')} ${blue(
      `💪  Generating ${allBuildsCount} builds in total...`,
    )}`,
  )

  log('\n')

  await Promise.resolve()
    .then(() => createBuilds())
    .then(() => {
      log(`${step('[4/4]')} ${blue('🎉  Done!')}`)
    })
}

export { runBuild }
