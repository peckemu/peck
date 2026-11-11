import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PetRules } from '@peck/game'
import { OwnPetSwitchOutgoing, PetSwitchIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PetWalk } from '../walk/index.ts'

/**
 * Chooses the player's pet
 * @class
 */
@injectable()
@signedIn
export class PetSwitchHandler {
  /**
   * Brings pets out
   */
  private readonly walk = inject<PetWalk>(PetWalk)

  /**
   * What pets can do
   */
  private readonly rules = inject<PetRules>(PetRules)

  /**
   * Brings the pet out
   * @param session the pet owner
   * @param packet which pet comes out
   */
  @on<PetSwitchIncoming>(PetSwitchIncoming)
  public async switch(
    session: Session<GameClient>,
    packet: PetSwitchIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const ocean = PetRules.inOcean(player)
    const pet = packet.invId === 0 ? null : player.pets.get(packet.invId)
    const allowed =
      packet.invId === 0 || (!!pet && this.rules.canFollow(player, pet, ocean))

    if (!player.avatar || !allowed) {
      return client.send<OwnPetSwitchOutgoing>(
        OwnPetSwitchOutgoing.failure(packet.room),
      )
    }

    await client.send<OwnPetSwitchOutgoing>(
      OwnPetSwitchOutgoing.of({
        room: player.roomId,
        userId: player.id,
        invId: packet.invId,
      }),
    )
    await this.walk.bringOut(client, packet.invId, ocean)
  }
}
