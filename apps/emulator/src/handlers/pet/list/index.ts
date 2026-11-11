import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PetListIncoming, PetListOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'

/**
 * Lists a player's pets
 * @class
 */
@injectable()
@signedIn
export class PetListHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Sends a player's pets
   * @param session who asked
   * @param packet whose pets to show
   */
  @on<PetListIncoming>(PetListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: PetListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const own = packet.userName.toLowerCase() === player.username.toLowerCase()
    const owner = own ? player : await this.finder.find(packet.userName)

    if (!owner || (!own && player.buddies.blockedBy.has(owner.gameId))) {
      return client.send<PetListOutgoing>(PetListOutgoing.missing(packet.room))
    }

    await client.send<PetListOutgoing>(
      PetListOutgoing.of({
        room: packet.room,
        userName: owner.username,
        pets: [...owner.pets],
      }),
    )
  }
}
