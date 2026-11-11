import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PetRepository } from '@peck/database'
import { PetRules } from '@peck/game'
import { PetReleaseIncoming, PetReleaseOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PetWalk } from '../walk/index.ts'

/**
 * Frees a pet
 * @class
 */
@injectable()
@signedIn
export class PetReleaseHandler {
  /**
   * Changes pets
   */
  private readonly repository = inject<PetRepository>(PetRepository)

  /**
   * Brings pets out
   */
  private readonly walk = inject<PetWalk>(PetWalk)

  /**
   * Frees and puts away a pet
   * @param session the pet owner
   * @param packet which pet goes
   */
  @on<PetReleaseIncoming>(PetReleaseIncoming)
  public async release(
    session: Session<GameClient>,
    packet: PetReleaseIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const owned = player.pets.get(packet.invId) !== null
    if (
      !owned ||
      !(await this.repository.release(player.gameId, packet.invId))
    ) {
      return client.send<PetReleaseOutgoing>(
        PetReleaseOutgoing.failure(packet.room),
      )
    }

    const wasOut =
      player.petOut(PetRules.inOcean(player))?.invId === packet.invId

    player.pets.remove(packet.invId)
    for (const avatar of player.avatars) {
      if (avatar.landPetInvIdx === packet.invId) avatar.landPetInvIdx = 0
      if (avatar.oceanPetInvIdx === packet.invId) avatar.oceanPetInvIdx = 0
    }

    await client.send<PetReleaseOutgoing>(
      PetReleaseOutgoing.of({ room: packet.room, invId: packet.invId }),
    )
    if (wasOut) await this.walk.tellRoom(client)
  }
}
