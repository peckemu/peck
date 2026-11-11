import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PetRepository } from '@peck/database'
import { PetCatalogue, PetRules } from '@peck/game'
import { PetNameIncoming, PetNameOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PetWalk } from '../walk/index.ts'

/**
 * Names a hatched egg
 * @class
 */
@injectable()
@signedIn
export class PetNameHandler {
  /**
   * Every pet
   */
  private readonly pets = inject<PetCatalogue>(PetCatalogue)

  /**
   * Changes pets
   */
  private readonly repository = inject<PetRepository>(PetRepository)

  /**
   * Brings pets out
   */
  private readonly walk = inject<PetWalk>(PetWalk)

  /**
   * What pets can do
   */
  private readonly rules = inject<PetRules>(PetRules)

  /**
   * Names the pet
   * @param session the pet owner
   * @param packet the pet and its new name
   */
  @on<PetNameIncoming>(PetNameIncoming)
  public async rename(
    session: Session<GameClient>,
    packet: PetNameIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const pet = player.pets.get(packet.invId)
    const now = Math.floor(Date.now() / 1000)
    const name = this.rules.nameOf(packet.firstNameId, packet.secondNameId)
    const egg = pet ? this.pets.get(pet.defId)?.egg === true : false

    const named =
      pet && egg && pet.name === '' && pet.hatched(now) && name !== null
        ? (await this.repository.change(player.gameId, pet.invId, {
            lBits: pet.lBits,
            uBits: pet.uBits,
            eBits: pet.eBits,
            name,
          })) !== null
        : false

    if (!pet || !named || name === null) {
      return client.send<PetNameOutgoing>(PetNameOutgoing.failure(packet.room))
    }

    pet.name = name
    await client.send<PetNameOutgoing>(
      PetNameOutgoing.of({ room: packet.room, invId: pet.invId, name }),
    )
    await this.walk.tellRoom(client)
  }
}
