import {
  AccessRepository,
  AccountRepository,
  createDatabase,
  type RoleView,
} from '@peck/database'
import { Command, type Options } from '@peck/plugins'

/**
 * Makes an account and gives it a role
 * @class
 */
export class AccountCreateCommand extends Command {
  /**
   * What you type to run it
   */
  public readonly name = 'account:create'

  /**
   * Shown in the help
   */
  public readonly description = 'Creates an account with a staff role'

  /**
   * What it takes
   */
  public override readonly options = {
    database: { description: 'Database URL', env: 'DATABASE_URL' },
    username: { description: 'Username' },
    password: { description: 'Password' },
    email: { description: 'Email', optional: true },
    role: { description: 'Role key', fallback: 'owner' },
  }

  /**
   * Creates the account
   * @param options the account and where it goes
   */
  public async run(options: Options): Promise<void> {
    const username = String(options['username'])
    const password = String(options['password'])
    const email =
      typeof options['email'] === 'string'
        ? options['email']
        : `${username.toLowerCase()}@peck.local`
    const key = String(options['role'])

    const refusal =
      AccountCreateCommand.nameRefusal(username) ??
      AccountCreateCommand.passwordRefusal(password)
    if (refusal !== null) throw new Error(refusal)

    const database = createDatabase(String(options['database']), 1)
    try {
      const accounts = new AccountRepository(database)
      const access = new AccessRepository(database)

      const taken = await accounts.taken(username, email)
      if (taken !== null) throw new Error(`That ${taken} is taken`)

      const role = (await access.roles()).find(
        (each: RoleView): boolean => each.key === key,
      )
      if (role === undefined) throw new Error(`Role ${key} is not seeded`)

      const account = await accounts.create({ username, email, password })
      await access.assignRole(account.id, username, role, account.id)
      console.log(`Created ${username} as ${role.name}`)
    } finally {
      await database.end()
    }
  }

  /**
   * Why a username won't do, or null
   * @param username name to log in with
   */
  public static nameRefusal(username: string): string | null {
    return username.trim() === '' ? 'Username is missing' : null
  }

  /**
   * Why a password won't do, or null
   * @param password password to log in with
   */
  public static passwordRefusal(password: string): string | null {
    return password.length < 8 ? 'Password needs at least 8 characters' : null
  }
}
