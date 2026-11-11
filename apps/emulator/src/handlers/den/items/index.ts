import { inject, injectable } from '@needle-di/core'
import { DenItemsIncoming, type DenItemsOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { DenView } from '../view/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists the player's den items
 * @class
 */
@injectable()
@signedIn
export class DenItemsHandler {
  /**
   * Shows den items
   */
  private readonly view = inject<DenView>(DenView)

  /**
   * Sends the den items
   * @param session who sent it
   * @param packet the items request
   */
  @on<DenItemsIncoming>(DenItemsIncoming)
  public async items(
    session: Session<GameClient>,
    packet: DenItemsIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    await client.send<DenItemsOutgoing>(this.view.items(packet.room, player))
  }
}
