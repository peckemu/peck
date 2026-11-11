import { inject, injectable } from '@needle-di/core'
import {
  BlockedListOutgoing,
  BuddyListIncoming,
  BuddyListOutgoing,
  ListedBuddy,
  OnlineBuddy,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sends the buddy and blocked lists
 * @class
 */
@injectable()
@signedIn
export class BuddyListHandler {
  /**
   * Buddies across the cluster
   */
  private readonly buddies = inject<BuddyService>(BuddyService)

  /**
   * Sends the buddies and blocks
   * @param session who sent it
   * @param packet the list request
   */
  @on<BuddyListIncoming>(BuddyListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: BuddyListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const online = await this.buddies.online(player)
    const buddies = [...player.buddies]

    await client.send<BuddyListOutgoing>(
      BuddyListOutgoing.of({
        room: packet.room,
        online: buddies
          .filter(({ gameId }) => online.has(gameId))
          .map(({ username, uuid, accountType }): OnlineBuddy =>
            OnlineBuddy.of({ username, uuid, accountType }),
          ),
        offline: buddies
          .filter(({ gameId }) => !online.has(gameId))
          .map(({ username, uuid, accountType }): ListedBuddy =>
            ListedBuddy.of({ username, uuid, accountType }),
          ),
      }),
    )
    await client.send<BlockedListOutgoing>(
      BlockedListOutgoing.of({
        room: packet.room,
        usernames: player.buddies.blockedUsernames,
      }),
    )
  }
}
