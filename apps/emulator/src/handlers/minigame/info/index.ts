import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { MinigameCatalogue, type MinigameTemplate } from '@peck/game'
import { MinigameInfoIncoming, MinigameInfoOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Describes minigames
 * @class
 */
@injectable()
@signedIn
export class MinigameInfoHandler {
  /**
   * Every minigame
   */
  private readonly games = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * Describes the wanted games
   * @param session who sent it
   * @param packet the game they asked about
   */
  @on<MinigameInfoIncoming>(MinigameInfoIncoming)
  public async info(
    session: Session<GameClient>,
    packet: MinigameInfoIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const games = packet.gameDefIds.flatMap((defId): MinigameTemplate[] => {
      const game = this.games.get(defId)
      return game ? [game] : []
    })

    await client.send<MinigameInfoOutgoing>(
      MinigameInfoOutgoing.of({ room: packet.room, games }),
    )
  }
}
