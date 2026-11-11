import { inject, injectable } from '@needle-di/core'
import { BlockInfoIncoming, BlockInfoOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { PlayerFinder } from '../../../clients/finder/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Says whether a player blocks this one
 * @class
 */
@injectable()
@signedIn
export class BlockInfoHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Looks the player up and answers
   * @param session who sent it
   * @param packet the player to check
   */
  @on<BlockInfoIncoming>(BlockInfoIncoming)
  public async blocked(
    session: Session<GameClient>,
    packet: BlockInfoIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const other = await this.finder.find(packet.userName)
    const blocks = !!other && player.buddies.blockedBy.has(other.gameId)

    await client.send<BlockInfoOutgoing>(
      BlockInfoOutgoing.of({
        room: packet.room,
        userName: packet.userName,
        result: blocks,
      }),
    )
  }
}
