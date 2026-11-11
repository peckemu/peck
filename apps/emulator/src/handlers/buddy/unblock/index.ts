import { inject, injectable } from '@needle-di/core'
import { BuddyRepository } from '@peck/database'
import { UnblockIncoming, UnblockOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Unblocks a player
 * @class
 */
@injectable()
@signedIn
export class UnblockHandler {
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
   * Unblocks them
   * @param session who sent it
   * @param packet who to unblock
   */
  @Guards.limit(10, 30_000)
  @on<UnblockIncoming>(UnblockIncoming)
  public async unblock(
    session: Session<GameClient>,
    packet: UnblockIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const target = await this.finder.find(packet.userName)
    if (!target) {
      return client.send<UnblockOutgoing>(
        UnblockOutgoing.of({
          room: packet.room,
          userName: packet.userName,
          result: false,
        }),
      )
    }

    await this.repository.unblock(player.gameId, target.gameId)
    player.buddies.unblock(target.username)

    await this.buddies.publish({
      type: 'block',
      to: target.gameId,
      blockerGameId: player.gameId,
      on: false,
    })
    await client.send<UnblockOutgoing>(
      UnblockOutgoing.of({
        room: packet.room,
        userName: packet.userName,
        result: true,
      }),
    )
  }
}
