import { injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { UserVariablesIncoming, UserVariablesOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists the player's user variables
 * @class
 */
@injectable()
@signedIn
export class UserVariablesHandler {
  /**
   * Sends the variables
   * @param session who asked
   */
  @Guards.limit(5, 5_000)
  @on<UserVariablesIncoming>(UserVariablesIncoming)
  public async variables(session: Session<GameClient>): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    await client.send<UserVariablesOutgoing>(
      UserVariablesOutgoing.of({
        room: -1,
        userVars: [...player.variables.values()],
      }),
    )
  }
}
