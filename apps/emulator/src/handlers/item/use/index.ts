import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { AvatarRepository } from '@peck/database'
import { ItemCatalogue, Wardrobe } from '@peck/game'
import {
  ItemChangeOutgoing,
  ItemUseIncoming,
  ItemUseOutgoing,
  ItemWornOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * The most items one change names
 */
const MOST_ITEMS = 40

/**
 * Dresses the player's animal
 * @class
 */
@injectable()
@signedIn
export class ItemUseHandler {
  /**
   * Keeps animals
   */
  private readonly avatars = inject<AvatarRepository>(AvatarRepository)

  /**
   * Every clothing item
   */
  private readonly items = inject<ItemCatalogue>(ItemCatalogue)

  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Dresses the animal
   * @param session who sent it
   * @param packet the item they used
   */
  @Guards.limit(10, 5_000)
  @on<ItemUseIncoming>(ItemUseIncoming)
  public async use(
    session: Session<GameClient>,
    packet: ItemUseIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const { avatar } = player
    const ids = packet.invIds.map(Number)
    const valid =
      packet.wearCount >= 0 &&
      packet.removeCount >= 0 &&
      packet.wearCount + packet.removeCount === ids.length &&
      ids.length <= MOST_ITEMS &&
      ids.every((id) => Number.isInteger(id))

    const dressed =
      avatar && valid
        ? new Wardrobe(this.items).dress(
            player,
            avatar,
            ids.slice(0, packet.wearCount),
            ids.slice(packet.wearCount),
          )
        : { refusal: 'unreadable' }

    if (!avatar || 'refusal' in dressed) {
      client.log.info(
        { refusal: 'refusal' in dressed ? dressed.refusal : 'no avatar' },
        'dressing refused',
      )
      return client.send<ItemUseOutgoing>(ItemUseOutgoing.refused(packet.room))
    }

    await this.avatars.dress(
      player.gameId,
      {
        perUserAvId: avatar.perUserId,
        eyesDefId: avatar.eyesDefId,
        patternDefId: avatar.patternDefId,
      },
      dressed.changed.flatMap((invId) => {
        const item = player.items.get(invId)
        return item ? [{ invId, equippedAvatars: item.equippedAvatars }] : []
      }),
    )

    await client.send<ItemChangeOutgoing>(
      ItemChangeOutgoing.of({
        perUserAvId: avatar.perUserId,
        userName: player.username,
        change: { added: dressed.added, removed: dressed.removed },
      }),
    )
    await client.send<ItemUseOutgoing>(ItemUseOutgoing.dressed(packet.room))

    const { room } = player
    if (!room) return

    await this.sessions.broadcast<ItemWornOutgoing>(
      room.id,
      ItemWornOutgoing.of({
        perUserAvId: avatar.perUserId,
        userName: player.username,
        patternDefId: avatar.patternDefId,
        eyesDefId: avatar.eyesDefId,
        items: player.worn(avatar),
      }),
      client,
    )
  }
}
