import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { DiamondCatalogue, DiamondType, PetCatalogue } from '@peck/game'
import { PetBuyIncoming, PetCreateOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { ON_SALE } from '@peck/shared'

import { GameClient } from '../../../clients/client/index.ts'
import { PetAdoption } from '../adoption/index.ts'

/**
 * The diamonds currency
 */
const DIAMONDS = 3

/**
 * Adopts a diamond pet
 * @class
 */
@injectable()
@signedIn
export class PetBuyHandler {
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
   * @param session who is buying
   * @param packet the pet they picked
   */
  @Guards.limit(10, 5_000)
  @on<PetBuyIncoming>(PetBuyIncoming)
  public async buy(
    session: Session<GameClient>,
    packet: PetBuyIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const entry = this.diamonds.get(packet.itemDefId)
    const definition = this.pets.get(packet.lBits & 0xff)
    const sells =
      !!entry &&
      !!definition &&
      packet.fromRedemption !== 1 &&
      this.diamonds.selling(DiamondType.Pet, definition.defId)?.defId ===
        entry.defId

    let adopted = false
    if (sells) {
      adopted = await this.adoption.adopt(
        client,
        packet.room,
        definition,
        {
          shopId: packet.shopId,
          diamondDefId: entry.defId,
          currency: DIAMONDS,
          cost:
            entry.status === ON_SALE ? Math.ceil(entry.cost * 0.5) : entry.cost,
        },
        packet,
      )
    }

    if (!adopted) {
      client.log.info(
        { itemDefId: packet.itemDefId },
        'diamond pet not adopted',
      )
      await client.send<PetCreateOutgoing>(
        PetCreateOutgoing.failure(packet.room),
      )
    }
  }
}
