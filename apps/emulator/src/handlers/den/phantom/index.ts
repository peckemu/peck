import { inject, injectable } from '@needle-di/core'
import { type Player } from '@peck/game'
import { DenPhantomIncoming, DenPhantomOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Turns the player into a phantom or back
 * @class
 */
@injectable()
@signedIn
export class DenPhantomHandler {
  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Shows the den the change
   * @param session who sent it
   * @param packet the phantom toggle
   */
  @Guards.limit(10, 5_000)
  @on<DenPhantomIncoming>(DenPhantomIncoming)
  public async phantom(
    session: Session<GameClient>,
    packet: DenPhantomIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const refusal = this.refusal(player)
    if (refusal !== null) {
      client.log.info({ refusal }, 'phantom refused')
      return
    }

    await this.sessions.broadcast<DenPhantomOutgoing>(
      player.roomId,
      DenPhantomOutgoing.of({
        room: player.roomId,
        success: true,
        userId: player.id,
        phantom: packet.phantom,
      }),
    )
  }

  /**
   * Finds why the player can't change
   * @param player The player
   * @returns The reason, or null
   */
  private refusal(player: Player): string | null {
    if (!player.room) return 'not in a room'
    if (!player.room.template.den) return 'not in a den'

    return null
  }
}
