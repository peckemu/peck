import { inject, injectable } from '@needle-di/core'
import { BuddyRepository } from '@peck/database'
import {
  BuddyAnswerIncoming,
  BuddyChange,
  BuddyRequestOutgoing,
  BuddyRequestStatus,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { UserVar } from '@peck/shared'
import { on, type Session } from '@netifyjs/protocol'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'
import { PlayerVariables } from '../../../clients/variables/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Answers a buddy request
 * @class
 */
@injectable()
@signedIn
export class BuddyAnswerHandler {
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
   * Raises the player's counters
   */
  private readonly variables = inject<PlayerVariables>(PlayerVariables)

  /**
   * Answers a buddy request
   * @param session who sent it
   * @param packet their answer
   */
  @on<BuddyAnswerIncoming>(BuddyAnswerIncoming)
  public async answer(
    session: Session<GameClient>,
    packet: BuddyAnswerIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const asker = await this.finder.find(packet.userName)
    if (!asker) return

    const accept = packet.accept === 1
    const outcome = await this.repository.answer(
      player.gameId,
      asker.gameId,
      accept,
      player.buddyLimit,
      asker.buddyLimit,
    )

    switch (outcome) {
      case 'became': {
        const buddy = BuddyService.entry(asker)
        player.buddies.add(buddy)

        await this.variables.raise(client, UserVar.BuddiesAdded, 1)
        await this.buddies.tell(client, buddy, true, BuddyChange.Added)
        return this.buddies.publish({
          type: 'buddy-added',
          to: asker.gameId,
          buddy: BuddyService.entry(player),
        })
      }

      case 'my-list-full':
        return client.send<BuddyRequestOutgoing>(
          BuddyRequestOutgoing.of({
            room: -1,
            status: BuddyRequestStatus.MyListFull,
            userName: asker.username,
            userNameModerated: 1,
          }),
        )

      case 'their-list-full':
        return client.send<BuddyRequestOutgoing>(
          BuddyRequestOutgoing.of({
            room: -1,
            status: BuddyRequestStatus.TheirListFull,
            userName: asker.username,
            userNameModerated: 1,
          }),
        )

      case 'declined':
        return this.buddies.publish({
          type: 'buddy-declined',
          to: asker.gameId,
          username: player.username,
        })

      case 'none':
        return
    }
  }
}
