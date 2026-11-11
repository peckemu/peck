import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import {
  DenMasterpiece,
  DenMasterpiecesIncoming,
  DenMasterpiecesOutgoing,
  ShownMasterpiece,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'

/**
 * Lists the masterpieces placed in a den
 * @class
 */
@injectable()
@signedIn
export class DenMasterpiecesHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Sends the den's masterpieces
   * @param session who sent it
   * @param packet whose den they are in
   */
  @Guards.limit(5, 5_000)
  @on<DenMasterpiecesIncoming>(DenMasterpiecesIncoming)
  public async list(
    session: Session<GameClient>,
    packet: DenMasterpiecesIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const owner = await this.finder.find(packet.userName)
    const own = owner?.gameId === client.playing.gameId

    const items = (owner?.denItems ?? []).flatMap(
      ({ defId, invIdx, version, categoryId, masterpiece }) => {
        if (categoryId === 0 || !masterpiece) return []
        if (!own && !masterpiece.approved) return []

        return [
          DenMasterpiece.of({
            defId,
            invIdx,
            version,
            approved: masterpiece.approved,
            masterpiece: ShownMasterpiece.of(masterpiece),
          }),
        ]
      },
    )

    await client.send<DenMasterpiecesOutgoing>(
      DenMasterpiecesOutgoing.of({
        room: packet.room,
        items,
      }),
    )
  }
}
