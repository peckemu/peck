import { inject, injectable } from '@needle-di/core'
import { BuddyRepository } from '@peck/database'
import {
  BlockIncoming,
  BlockOutgoing,
  BuddyRemoveOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Blocks a player
 * @class
 */
@injectable()
@signedIn
export class BlockHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * The buddies and blocks
   */
  private readonly repository = inject<BuddyRepository>(BuddyRepository)

  /**
   * Buddies across the cluster
   */
  private readonly buddies = inject<BuddyService>(BuddyService)

  /**
   * Blocks them
   * @param session who sent it
   * @param packet who to block
   */
  @Guards.limit(10, 30_000)
  @on<BlockIncoming>(BlockIncoming)
  public async block(
    session: Session<GameClient>,
    packet: BlockIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const target = await this.finder.find(packet.userName)
    if (!target || target.gameId === player.gameId) {
      return client.send<BlockOutgoing>(
        BlockOutgoing.of({
          room: packet.room,
          userName: packet.userName,
          result: false,
        }),
      )
    }

    const wereBuddies = await this.repository.block(
      player.gameId,
      target.gameId,
    )
    player.buddies.block({ gameId: target.gameId, username: target.username })

    if (wereBuddies) {
      await client.send<BuddyRemoveOutgoing>(
        BuddyRemoveOutgoing.of({ room: -1, userName: target.username }),
      )
      await this.buddies.publish({
        type: 'buddy-removed',
        to: target.gameId,
        username: player.username,
      })
    }

    await this.buddies.publish({
      type: 'block',
      to: target.gameId,
      blockerGameId: player.gameId,
      on: true,
    })
    await client.send<BlockOutgoing>(
      BlockOutgoing.of({
        room: packet.room,
        userName: packet.userName,
        result: true,
      }),
    )
  }
}
