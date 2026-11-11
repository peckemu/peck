import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Top of the client package
 */
const ROOT = join(import.meta.dir, '../..')

/**
 * Loader source
 */
const SOURCE = join(ROOT, 'src')

/**
 * Where loader.swf goes
 */
const OUTPUT = join(ROOT, 'build')

/**
 * Name of the compiler image
 */
const IMAGE = 'peck-loader-builder'

/**
 * Compiles loader.swf in Docker, or with a Flex SDK you already have
 * @class
 */
export class LoaderBuild {
  /**
   * Builds the movie
   */
  public static async run(): Promise<void> {
    await mkdir(OUTPUT, { recursive: true })

    if (Bun.env['FLEX_HOME']) {
      await Bun.$`sh ${join(ROOT, 'scripts/compile.sh')} ${SOURCE} ${join(OUTPUT, 'loader.swf')}`
      return
    }

    const refusal = await LoaderBuild.refusal()
    if (refusal !== null) throw new Error(refusal)

    await Bun.$`docker build --quiet -t ${IMAGE} ${ROOT}`
    await Bun.$`docker run --rm -v ${SOURCE}:/src:ro -v ${OUTPUT}:/out ${IMAGE}`
  }

  /**
   * Why Docker can't build it, or null
   */
  private static async refusal(): Promise<string | null> {
    if (Bun.which('docker') === null) return 'Docker is not installed'

    const running = await Bun.$`docker info`.nothrow().quiet()
    return running.exitCode === 0 ? null : 'Docker is not running'
  }
}

try {
  await LoaderBuild.run()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
