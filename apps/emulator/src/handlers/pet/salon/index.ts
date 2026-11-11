import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PetRepository } from '@peck/database'
import { PetSalonIncoming, PetSalonOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PetWalk } from '../walk/index.ts'

/**
 * The salon price in gems
 */
const SALON_GEMS = 200

/**
 * The salon looks' place in the bits
 */
const SALON_MASK = 0xfff000

/**
 * Changes the pet out in the salon
 * @class
 */
@injectable()
@signedIn
export class PetSalonHandler {
  /**
   * Changes pets
   */
  private readonly repository = inject<PetRepository>(PetRepository)

  /**
   * Brings pets out
   */
  private readonly walk = inject<PetWalk>(PetWalk)

  /**
   * Pays for new looks
   * @param session the pet owner
   * @param packet the new looks
   */
  @on<PetSalonIncoming>(PetSalonIncoming)
  public async restyle(
    session: Session<GameClient>,
    packet: PetSalonIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const pet = player.petOut(packet.enviroType === 1)
    const looks = [packet.cat9, packet.cat10, packet.cat11]
    const valid = looks.every(
      (look) => Number.isInteger(look) && look >= 0 && look <= 15,
    )

    const uBits =
      (((pet?.uBits ?? 0) & ~SALON_MASK) |
        (packet.cat9 << 12) |
        (packet.cat10 << 16) |
        (packet.cat11 << 20)) >>>
      0
    const gems =
      pet && valid
        ? await this.repository.change(
            player.gameId,
            pet.invId,
            { lBits: pet.lBits, uBits, eBits: pet.eBits },
            SALON_GEMS,
          )
        : null

    if (!pet || gems === null) {
      return client.send<PetSalonOutgoing>(
        PetSalonOutgoing.failure(packet.room),
      )
    }

    pet.uBits = uBits
    player.wallet.set('gems', gems)

    await client.send<PetSalonOutgoing>(
      PetSalonOutgoing.of({ room: packet.room, gems, pet }),
    )
    await this.walk.tellRoom(client)
  }
}
