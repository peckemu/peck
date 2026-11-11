import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Item } from '@peck/game'
import {
  ItemListIncoming,
  ItemListOutgoing,
  ItemWornOutgoing,
  ListedItem,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'

/**
 * Lists an avatar's items
 * @class
 */
@injectable()
@signedIn
export class ItemListHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Sends the items
   * @param session who sent it
   * @param packet whose items they want
   */
  @on<ItemListIncoming>(ItemListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: ItemListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const owner = await this.finder.find(packet.userName)
    const avatar = owner?.findAvatar(packet.perUserAvId)

    if (!owner || !avatar) {
      client.log.info({ userName: packet.userName }, 'no such avatar')
      return
    }

    const full = packet.full === 1 && owner === client.playing

    const head = {
      room: packet.room,
      perUserAvId: avatar.perUserId,
      userName: owner.username,
      patternDefId: avatar.patternDefId,
      eyesDefId: avatar.eyesDefId,
    }

    if (full) {
      return client.send<ItemListOutgoing>(
        ItemListOutgoing.of({
          ...head,
          items: [...owner.items].map((item: Item): ListedItem =>
            ListedItem.of({
              defId: item.defId,
              invId: item.invId,
              color: item.color,
              equippedAvatars: item.equippedAvatars,
              denStoreInvIdx: item.denStoreInvIdx,
            }),
          ),
        }),
      )
    }

    await client.send<ItemWornOutgoing>(
      ItemWornOutgoing.of({ ...head, items: owner.worn(avatar) }),
    )
  }
}
