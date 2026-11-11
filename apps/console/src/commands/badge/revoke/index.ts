import {
  AccountRepository,
  BadgeRepository,
  createDatabase,
} from '@peck/database'
import { Command, type Options } from '@peck/plugins'

/**
 * Takes a badge from an account
 * @class
 */
export class BadgeRevokeCommand extends Command {
  /**
   * What you type to run it
   */
  public readonly name = 'badge:revoke'

  /**
   * Shown in the help
   */
  public readonly description = 'Takes a badge from an account'

  /**
   * What it takes
   */
  public override readonly options = {
    database: { description: 'Database URL', env: 'DATABASE_URL' },
    username: { description: 'Who loses it' },
    badge: { description: 'Badge key' },
  }

  /**
   * Takes the badge back
   * @param options who loses which badge
   */
  public async run(options: Options): Promise<void> {
    const username = String(options['username'])
    const key = String(options['badge'])

    const database = createDatabase(String(options['database']), 1)
    try {
      const badges = new BadgeRepository(database)

      const badge = await badges.byKey(key)
      if (!badge) throw new Error('Badge not found')

      const account = await new AccountRepository(database).byLogin(username)
      if (!account) throw new Error('Account not found')

      const revoked = await badges.revoke(badge, account, null)
      if (!revoked) throw new Error("Account doesn't have this badge")

      console.log(`Took ${badge.key} from ${account.username}`)
    } finally {
      await database.end()
    }
  }
}
