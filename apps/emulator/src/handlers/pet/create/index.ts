import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import {
  DiamondCatalogue,
  DiamondType,
  PetCatalogue,
  PetUnlocks,
} from '@peck/game'
import { PetCreateIncoming, PetCreateOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { ON_SALE } from '@peck/shared'

import { GameClient } from '../../../clients/client/index.ts'
import { PetAdoption } from '../adoption/index.ts'

/**
 * The gems currency
 */
const GEMS = 0

/**
 * Adopts a pet from the pet creator
 * @class
 */
@injectable()
@signedIn
export class PetCreateHandler {
  /**
   * Every pet
   */
  private readonly pets = inject<PetCatalogue>(PetCatalogue)

  /**
   * Every diamond shop entry
   */
  private readonly diamonds = inject<DiamondCatalogue>(DiamondCatalogue)

  /**
   * Adopts pets
   */
  private readonly adoption = inject<PetAdoption>(PetAdoption)

  /**
   * Adopts the pet
   * @param session who is adopting
   * @param packet the pet they made
   */
  @Guards.limit(10, 5_000)
  @on<PetCreateIncoming>(PetCreateIncoming)
  public async create(
    session: Session<GameClient>,
    packet: PetCreateIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const definition =
      packet.fromRedemption === 1 ? null : this.pets.get(packet.lBits & 0xff)
    const cost = definition
      ? this.cost(definition.defId, player.unlockedPets)
      : null

    const adopted =
      definition && cost !== null && cost > 0
        ? await this.adoption.adopt(
            client,
            packet.room,
            definition,
            {
              shopId: packet.shopId,
              diamondDefId: 0,
              currency: GEMS,
              cost,
            },
            packet,
          )
        : false

    if (!adopted) {
      client.log.info({ lBits: packet.lBits }, 'pet not adopted')
      await client.send<PetCreateOutgoing>(
        PetCreateOutgoing.failure(packet.room),
      )
    }
  }

  /**
   * Prices a pet in gems
   * @param defId The pet's definition id
   * @param unlockedPets The pets the player has unlocked
   * @returns The cost, or null
   */
  private cost(defId: number, unlockedPets: string): number | null {
    const definition = this.pets.get(defId)
    if (!definition) return null

    const entry = this.diamonds.selling(DiamondType.Pet, defId)
    if (entry) {
      if (!PetUnlocks.has(unlockedPets, defId)) return null

      return entry.status === ON_SALE
        ? Math.ceil(definition.cost * 0.5)
        : definition.cost
    }

    return definition.reward || definition.egg ? null : definition.cost
  }
}
