import { inject, injectable } from '@needle-di/core'
import { BuddyRepository } from '@peck/database'
import { BuddyRemoveIncoming, BuddyRemoveOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Ends a buddyship
 * @class
 */
@injectable()
@signedIn
export class BuddyRemoveHandler {
  /**
   * The buddies and blocks
   */
  private readonly repository = inject<BuddyRepository>(BuddyRepository)

  /**
   * Buddies across the cluster
   */
  private readonly buddies = inject<BuddyService>(BuddyService)

  /**
   * Ends the buddyship
   * @param session who sent it
   * @param packet the buddy to drop
   */
  @on<BuddyRemoveIncoming>(BuddyRemoveIncoming)
  public async remove(
    session: Session<GameClient>,
    packet: BuddyRemoveIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const buddy = player.buddies.get(packet.userName)
    if (
      !buddy ||
      !(await this.repository.remove(player.gameId, buddy.gameId))
    ) {
      return
    }

    player.buddies.remove(buddy.username)

    await client.send<BuddyRemoveOutgoing>(
      BuddyRemoveOutgoing.of({ room: packet.room, userName: buddy.username }),
    )
    await this.buddies.publish({
      type: 'buddy-removed',
      to: buddy.gameId,
      username: player.username,
    })
  }
}
