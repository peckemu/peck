import { BadgeRepository, createDatabase } from '@peck/database'
import { Command, type Options } from '@peck/plugins'

/**
 * Makes a badge
 * @class
 */
export class BadgeCreateCommand extends Command {
  /**
   * What you type to run it
   */
  public readonly name = 'badge:create'

  /**
   * Shown in the help
   */
  public readonly description = 'Makes a badge'

  /**
   * What it takes
   */
  public override readonly options = {
    database: { description: 'Database URL', env: 'DATABASE_URL' },
    key: { description: 'Lowercase slug' },
    name: { description: 'Name players see' },
    description: { description: 'What it is for', optional: true },
    color: { description: 'Hex colour', fallback: '#c8965f' },
    position: { description: 'Place in the list', fallback: '0' },
    hidden: { description: 'Keeps it off public pages', flag: true },
  }

  /**
   * Saves the badge
   * @param options the badge and where it goes
   */
  public async run(options: Options): Promise<void> {
    const input = {
      key: String(options['key']).trim(),
      name: String(options['name']).trim(),
      description:
        typeof options['description'] === 'string'
          ? options['description']
          : '',
      color: String(options['color']),
      position: Number(options['position']),
      hidden: options['hidden'] === true,
    }

    const refusal = BadgeRepository.refusal(input)
    if (refusal !== null) throw new Error(refusal)

    const database = createDatabase(String(options['database']), 1)
    try {
      const badge = await new BadgeRepository(database).create(input, null)
      if (!badge) throw new Error('Badge key is taken')

      console.log(`Made badge ${badge.key}`)
    } finally {
      await database.end()
    }
  }
}
