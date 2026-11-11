import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Adventure, Adventures } from '@peck/game'
import { QuestStartIncoming, QuestStartOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Starts an adventure
 * @class
 */
@injectable()
@signedIn
export class QuestStartHandler {
  /**
   * Every adventure being played
   */
  private readonly adventures = inject<Adventures>(Adventures)

  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Starts the player's adventure
   * @param session the host
   * @param packet the lobby's start
   */
  @on<QuestStartIncoming>(QuestStartIncoming)
  public async start(
    session: Session<GameClient>,
    packet: QuestStartIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.adventures.of(player.gameId)
    const refusal = QuestStartHandler.refusal(adventure, player.gameId)
    if (refusal === null && adventure && (await this.runner.start(adventure))) {
      return
    }

    client.log.info(
      { refusal: refusal ?? 'no room' },
      'adventure start refused',
    )
    await client.send<QuestStartOutgoing>(
      QuestStartOutgoing.failed(packet.room, adventure?.template.defId ?? 0),
    )
  }

  /**
   * Checks a player can start their adventure
   * @param adventure The adventure, or null
   * @param gameId The player
   * @returns The reason, or null
   */
  private static refusal(
    adventure: Adventure | null,
    gameId: number,
  ): string | null {
    if (!adventure) return 'not in a lobby'
    if (adventure.started) return 'already started'
    if (adventure.host !== null && adventure.host !== gameId) {
      return 'not the host'
    }
    if (adventure.size < adventure.template.avatarMin) return 'too few players'

    return null
  }
}
