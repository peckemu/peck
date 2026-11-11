import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { MinigameLeaveIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../tables/index.ts'

/**
 * Leaves a minigame
 * @class
 */
@injectable()
@signedIn
export class MinigameLeaveHandler {
  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Takes the player from the game
   * @param session who sent it
   */
  @on<MinigameLeaveIncoming>(MinigameLeaveIncoming)
  public async leave(session: Session<GameClient>): Promise<void> {
    const client = GameClient.of(session)
    await this.tables.leave(client)
  }
}
