import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PetRepository } from '@peck/database'
import { PetMasteryIncoming, PetMasteryOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PetWalk } from '../walk/index.ts'

/**
 * The mastery points the badge needs
 */
const MASTERY = 100

/**
 * The badge's place in the bits
 */
const BADGE_MASK = 0xf00

/**
 * Shows or hides a pet's mastery badge
 * @class
 */
@injectable()
@signedIn
export class PetMasteryHandler {
  /**
   * Changes pets
   */
  private readonly repository = inject<PetRepository>(PetRepository)

  /**
   * Brings pets out
   */
  private readonly walk = inject<PetWalk>(PetWalk)

  /**
   * Sets the pet's mastery
   * @param session the pet owner
   * @param packet the new mastery
   */
  @on<PetMasteryIncoming>(PetMasteryIncoming)
  public async master(
    session: Session<GameClient>,
    packet: PetMasteryIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const pet = player.pets.get(packet.invId)
    const show = packet.show === 1
    const uBits =
      (((pet?.uBits ?? 0) & ~BADGE_MASK) | ((show ? 1 : 0) << 8)) >>> 0

    const changed =
      pet && !(show && pet.masteryCounter < MASTERY)
        ? (await this.repository.change(player.gameId, pet.invId, {
            lBits: pet.lBits,
            uBits,
            eBits: pet.eBits,
          })) !== null
        : false

    if (!pet || !changed) {
      return client.send<PetMasteryOutgoing>(
        PetMasteryOutgoing.failure(packet.room),
      )
    }

    pet.uBits = uBits
    await client.send<PetMasteryOutgoing>(
      PetMasteryOutgoing.of({ room: packet.room, pet }),
    )
    await this.walk.tellRoom(client)
  }
}
