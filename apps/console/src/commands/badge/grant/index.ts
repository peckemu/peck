import {
  AccountRepository,
  BadgeRepository,
  createDatabase,
} from '@peck/database'
import { Command, type Options } from '@peck/plugins'

/**
 * Gives an account a badge
 * @class
 */
export class BadgeGrantCommand extends Command {
  /**
   * What you type to run it
   */
  public readonly name = 'badge:grant'

  /**
   * Shown in the help
   */
  public readonly description = 'Gives an account a badge'

  /**
   * What it takes
   */
  public override readonly options = {
    database: { description: 'Database URL', env: 'DATABASE_URL' },
    username: { description: 'Who gets it' },
    badge: { description: 'Badge key' },
    note: { description: 'Staff note', optional: true },
  }

  /**
   * Hands the badge over
   * @param options who gets which badge
   */
  public async run(options: Options): Promise<void> {
    const username = String(options['username'])
    const key = String(options['badge'])
    const note =
      typeof options['note'] === 'string' && options['note'] !== ''
        ? options['note']
        : null

    const database = createDatabase(String(options['database']), 1)
    try {
      const badges = new BadgeRepository(database)

      const badge = await badges.byKey(key)
      if (!badge) throw new Error('Badge not found')

      const account = await new AccountRepository(database).byLogin(username)
      if (!account) throw new Error('Account not found')

      const granted = await badges.grant(badge, account, note, null)
      if (!granted) throw new Error('Account already has this badge')

      console.log(`Gave ${badge.key} to ${account.username}`)
    } finally {
      await database.end()
    }
  }
}
