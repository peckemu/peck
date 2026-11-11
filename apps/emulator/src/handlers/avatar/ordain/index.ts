import { inject, injectable } from '@needle-di/core'
import { AvatarRepository } from '@peck/database'
import { AvatarRules, type Player } from '@peck/game'
import { AvatarOrdainIncoming, AvatarOrdainOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The most animals a non-member keeps
 */
const MOST_KEPT = 2

/**
 * Chooses the animals a non-member keeps
 * @class
 */
@injectable()
@signedIn
export class AvatarOrdainHandler {
  /**
   * Keeps animals
   */
  private readonly avatars = inject<AvatarRepository>(AvatarRepository)

  /**
   * Keeps the slots chosen
   * @param session who sent it
   * @param packet the animals to keep
   */
  @Guards.limit(3, 5_000)
  @on<AvatarOrdainIncoming>(AvatarOrdainIncoming)
  public async ordain(
    session: Session<GameClient>,
    packet: AvatarOrdainIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const slots = packet.avInvIds.map(Number)

    const refusal = this.refusal(player, slots)
    if (refusal !== null) {
      client.log.info({ refusal }, 'animals kept refused')
      return client.send<AvatarOrdainOutgoing>(
        AvatarOrdainOutgoing.refused(packet.room),
      )
    }

    player.avatarSlotFlags = AvatarRules.choosing(player, slots)
    await this.avatars.ordain(player.gameId, player.avatarSlotFlags)

    await client.send<AvatarOrdainOutgoing>(
      AvatarOrdainOutgoing.chosen(packet.room),
    )
  }

  /**
   * Checks the slots
   * @param player The player
   * @param slots The slots chosen
   * @returns The reason, or null
   */
  private refusal(player: Player, slots: readonly number[]): string | null {
    if (slots.length === 0 || slots.length > MOST_KEPT) {
      return 'not one or two animals'
    }
    if (new Set(slots).size !== slots.length) return 'the same animal twice'
    if (
      !slots.every((slot) => Number.isInteger(slot) && player.avatars.has(slot))
    ) {
      return 'no such animal'
    }

    return null
  }
}
