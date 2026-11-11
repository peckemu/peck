import { BadgeRepository, createDatabase } from '@peck/database'
import { Command, type Options } from '@peck/plugins'

/**
 * Lists every badge
 * @class
 */
export class BadgeListCommand extends Command {
  /**
   * What you type to run it
   */
  public readonly name = 'badge:list'

  /**
   * Shown in the help
   */
  public readonly description = 'Lists every badge'

  /**
   * What it takes
   */
  public override readonly options = {
    database: { description: 'Database URL', env: 'DATABASE_URL' },
  }

  /**
   * Prints the badges
   * @param options where the database is
   */
  public async run(options: Options): Promise<void> {
    const database = createDatabase(String(options['database']), 1)
    try {
      const badges = await new BadgeRepository(database).list(true)
      if (badges.length === 0) console.log('No badges')

      for (const badge of badges) {
        const hidden = badge.hidden ? ' hidden' : ''

        console.log(
          `${badge.key} ${badge.name} ${badge.color} position ${badge.position}${hidden}`,
        )
      }
    } finally {
      await database.end()
    }
  }
}
