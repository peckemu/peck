import { join } from 'node:path'
import { parseEnv } from 'node:util'

import {
  cancel,
  confirm,
  intro,
  isCancel,
  log,
  note,
  outro,
  password,
  select,
  spinner,
  text,
} from '@clack/prompts'
import { Command, type Options, type PluginHost } from '@peck/plugins'
import { RedisClient, SQL } from 'bun'

import { saveEnv } from '../../env/index.ts'
import { AccountCreateCommand } from '../account/create/index.ts'
import { ContentImportCommand } from '../content/import/index.ts'
import { MigrateCommand } from '../database/migrate/index.ts'
import { SeedCommand } from '../database/seed/index.ts'

/**
 * Top of the repository
 */
const ROOT = join(import.meta.dir, '../../../../..')

/**
 * Settings file the apps read
 */
const ENV = join(ROOT, '.env')

/**
 * Settings file setup starts from
 */
const EXAMPLE = join(ROOT, '.env.example')

/**
 * A file the content import writes
 */
const IMPORTED = join(ROOT, 'packages/database/content/items.json')

/**
 * Where the database and Redis live
 */
type Services = {
  /**
   * Postgres connection URL
   */
  readonly database: string
  /**
   * Redis connection URL
   */
  readonly redis: string
}

/**
 * Walks a new install from nothing to a running server
 * @class
 */
export class SetupCommand extends Command {
  /**
   * What you type to run it
   */
  public readonly name = 'setup'

  /**
   * Shown in the help
   */
  public readonly description = 'Sets up a new install step by step'

  /**
   * Loaded plugins, for their migrations and seeds
   */
  private readonly plugins: PluginHost

  /**
   * @param plugins loaded plugins
   */
  public constructor(plugins: PluginHost) {
    super()
    this.plugins = plugins
  }

  /**
   * Runs every step in order
   * @param _options nothing yet
   */
  public async run(_options: Options): Promise<void> {
    if (!process.stdin.isTTY) throw new Error('Setup needs a terminal')

    intro('Peck setup')
    await SetupCommand.tools()

    const settings = await SetupCommand.settings()
    const services = await SetupCommand.services(settings)
    const server = await SetupCommand.server(settings)
    await saveEnv(ENV, {
      DATABASE_URL: services.database,
      REDIS_URL: services.redis,
      ...server,
    })
    log.success('Saved .env')

    await this.migrate(services.database)
    const imported = await SetupCommand.content(settings)
    if (imported) await this.seed(services.database)
    await SetupCommand.admin(services.database)

    note(
      [
        'bun run dev     everything, reloading on changes',
        'bun run start   everything, for a live server',
      ].join('\n'),
      'Start it with',
    )
    outro('Peck is set up')
  }

  /**
   * Makes sure Bun is new enough
   */
  private static async tools(): Promise<void> {
    const manifest = (await Bun.file(join(ROOT, 'package.json')).json()) as {
      readonly engines?: { readonly bun?: string }
    }
    const range = manifest.engines?.bun ?? '*'
    if (!Bun.semver.satisfies(Bun.version, range)) {
      throw new Error(`Bun ${range} is needed, you have ${Bun.version}`)
    }

    log.success(`Bun ${Bun.version}`)
  }

  /**
   * Current settings, starting from the example
   */
  private static async settings(): Promise<Readonly<Record<string, string>>> {
    const env = Bun.file(ENV)
    if (!(await env.exists())) {
      await Bun.write(ENV, Bun.file(EXAMPLE))
      log.info('Made .env from .env.example')
    }

    const values = parseEnv(await env.text())
    return Object.fromEntries(
      Object.entries(values).filter(
        (entry): entry is [string, string] => entry[1] !== undefined,
      ),
    )
  }

  /**
   * Starts or finds Postgres and Redis
   * @param settings current settings
   */
  private static async services(
    settings: Readonly<Record<string, string>>,
  ): Promise<Services> {
    const where = SetupCommand.answer<'docker' | 'own'>(
      await select<'docker' | 'own'>({
        message: 'Where should Postgres and Redis run?',
        options: [
          { value: 'docker', label: 'Docker', hint: 'started for you' },
          { value: 'own', label: 'My own servers' },
        ],
      }),
    )

    const services =
      where === 'docker'
        ? await SetupCommand.docker(settings)
        : await SetupCommand.own(settings)

    const wait = spinner()
    wait.start('Connecting to Postgres and Redis')
    const failure = await SetupCommand.unreachable(services)
    if (failure !== null) {
      wait.error(failure)
      throw new Error(failure)
    }

    wait.stop('Postgres and Redis are up')
    return services
  }

  /**
   * Starts both with the repo's compose file
   * @param settings current settings
   */
  private static async docker(
    settings: Readonly<Record<string, string>>,
  ): Promise<Services> {
    if (Bun.which('docker') === null) {
      throw new Error('Docker is not installed')
    }

    const running = await Bun.$`docker info`.nothrow().quiet()
    if (running.exitCode !== 0) throw new Error('Docker is not running')

    const work = spinner()
    work.start('Starting Postgres and Redis in Docker')
    const started = await Bun.$`docker compose up -d postgres redis`
      .cwd(ROOT)
      .nothrow()
      .quiet()
    if (started.exitCode !== 0) {
      work.error('Docker could not start them')
      throw new Error(started.stderr.toString().trim())
    }

    work.stop('Docker started Postgres and Redis')
    return {
      database:
        settings['DATABASE_URL'] ?? 'postgres://peck:peck@localhost:5432/peck',
      redis: settings['REDIS_URL'] ?? 'redis://localhost:6379',
    }
  }

  /**
   * Asks for servers you already run
   * @param settings current settings
   */
  private static async own(
    settings: Readonly<Record<string, string>>,
  ): Promise<Services> {
    const database = SetupCommand.answer<string>(
      await text({
        message: 'Postgres URL',
        initialValue: settings['DATABASE_URL'] ?? '',
        validate: (value?: string): string | undefined =>
          value?.startsWith('postgres') === true
            ? undefined
            : 'Needs a postgres URL',
      }),
    )
    const redis = SetupCommand.answer<string>(
      await text({
        message: 'Redis URL',
        initialValue: settings['REDIS_URL'] ?? '',
        validate: (value?: string): string | undefined =>
          value?.startsWith('redis') === true ? undefined : 'Needs a redis URL',
      }),
    )

    return { database, redis }
  }

  /**
   * What can't be reached after a short wait, or null
   * @param services where they should be
   */
  private static async unreachable(services: Services): Promise<string | null> {
    let failure: string | null = null
    for (let tries = 0; tries < 30; tries++) {
      failure = await SetupCommand.reach(services)
      if (failure === null) return null

      await Bun.sleep(1000)
    }

    return failure
  }

  /**
   * Tries each once
   * @param services where they should be
   */
  private static async reach(services: Services): Promise<string | null> {
    const database = new SQL(services.database)
    try {
      await database`select 1`
    } catch {
      return 'Postgres is not reachable'
    } finally {
      await database.close()
    }

    const redis = new RedisClient(services.redis)
    try {
      await redis.send('PING', [])
    } catch {
      return 'Redis is not reachable'
    } finally {
      redis.close()
    }

    return null
  }

  /**
   * Asks where the game server listens
   * @param settings current settings
   */
  private static async server(
    settings: Readonly<Record<string, string>>,
  ): Promise<Record<string, string>> {
    const host = SetupCommand.answer<string>(
      await text({
        message: 'Address players connect to',
        initialValue: settings['PUBLIC_HOST'] ?? 'localhost',
      }),
    )
    const port = SetupCommand.answer<string>(
      await text({
        message: 'Game server port',
        initialValue: settings['PORT'] ?? '443',
        validate: (value?: string): string | undefined =>
          Number.isInteger(Number(value)) ? undefined : 'Needs a number',
      }),
    )

    return { PUBLIC_HOST: host, PORT: port }
  }

  /**
   * Builds the tables
   * @param database Postgres URL
   */
  private async migrate(database: string): Promise<void> {
    log.step('Running migrations')
    await new MigrateCommand(this.plugins).run({ database })
  }

  /**
   * Imports game data from your own client, whether it ran
   * @param settings current settings
   */
  private static async content(
    settings: Readonly<Record<string, string>>,
  ): Promise<boolean> {
    const done = await Bun.file(IMPORTED).exists()
    const wanted = SetupCommand.answer<boolean>(
      await confirm({
        message: done
          ? 'Game content is already imported. Import it again?'
          : 'Import the game content now? The seeds need it',
        initialValue: !done,
      }),
    )
    if (!wanted) return done

    note(
      'Point these at your own copy of the client. Peck does not ship or download one.',
      'Game content',
    )
    const required = (value?: string): string | undefined =>
      value === undefined || value.trim() === '' ? 'Needed' : undefined
    const flashvars = SetupCommand.answer<string>(
      await text({
        message: 'Flashvars URL',
        initialValue: settings['CONTENT_FLASHVARS_URL'] ?? '',
        validate: required,
      }),
    )
    const content = SetupCommand.answer<string>(
      await text({
        message: 'Content URL',
        initialValue: settings['CONTENT_URL'] ?? '',
        validate: required,
      }),
    )
    const key = SetupCommand.answer<string>(
      await text({
        message: 'Hash key',
        initialValue: settings['CONTENT_HASH_PREFIX'] ?? '',
        validate: required,
      }),
    )

    const command = new ContentImportCommand()
    log.step('Importing game content')
    await command.run({
      flashvars,
      content,
      key,
      out: command.options.out.fallback,
      save: true,
    })
    return true
  }

  /**
   * Fills the tables
   * @param database Postgres URL
   */
  private async seed(database: string): Promise<void> {
    const development = SetupCommand.answer<boolean>(
      await confirm({
        message: 'Add the development accounts and test data too?',
        initialValue: false,
      }),
    )

    log.step('Seeding the database')
    await new SeedCommand(this.plugins).run({
      database,
      production: !development,
    })
  }

  /**
   * Makes the first staff account
   * @param database Postgres URL
   */
  private static async admin(database: string): Promise<void> {
    const wanted = SetupCommand.answer<boolean>(
      await confirm({
        message: 'Create an owner account?',
        initialValue: true,
      }),
    )
    if (!wanted) return

    const username = SetupCommand.answer<string>(
      await text({
        message: 'Username',
        validate: (value?: string): string | undefined =>
          AccountCreateCommand.nameRefusal(value ?? '') ?? undefined,
      }),
    )
    const secret = SetupCommand.answer<string>(
      await password({
        message: 'Password',
        validate: (value?: string): string | undefined =>
          AccountCreateCommand.passwordRefusal(value ?? '') ?? undefined,
      }),
    )

    await new AccountCreateCommand().run({
      database,
      username,
      password: secret,
      role: 'owner',
    })
  }

  /**
   * The answer, unless they cancelled
   * @param value what the prompt gave back
   */
  private static answer<T>(value: T | symbol): T {
    if (isCancel(value)) {
      cancel('Setup cancelled')
      throw new Error('Setup cancelled')
    }

    return value as T
  }
}
