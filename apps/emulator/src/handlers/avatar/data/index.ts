import { inject, injectable } from '@needle-di/core'
import { type Item } from '@peck/game'
import {
  AvatarDataIncoming,
  AvatarDataOutgoing,
  ItemListOutgoing,
  ItemWornOutgoing,
  ListedItem,
  OwnAvatarDataOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { PlayerFinder } from '../../../clients/finder/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * No items
 */
const NONE = 0

/**
 * Every item
 */
const ALL = 1

/**
 * Sends one of a player's avatars
 * @class
 */
@injectable()
@signedIn
export class AvatarDataHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Sends the avatar
   * @param session who sent it
   * @param packet whose avatar
   */
  @on<AvatarDataIncoming>(AvatarDataIncoming)
  public async show(
    session: Session<GameClient>,
    packet: AvatarDataIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const owner = await this.finder.find(packet.userName)
    const avatar = owner?.findAvatar(packet.perUserAvId)

    if (!owner || !avatar) {
      client.log.info({ userName: packet.userName }, 'no such avatar')
      return
    }

    const own = owner === client.playing
    const [color1, color2, color3] = avatar.colors
    const shown = {
      userName: owner.username,
      uuid: owner.uuid,
      nameBar: owner.nameBarData,
      perUserAvId: avatar.perUserId,
      avTypeId: avatar.typeId,
      customAvId: avatar.customId,
      color1,
      color2,
      color3,
      avName: avatar.name,
      questLevel: avatar.questLevel,
    }

    if (own) {
      await client.send<OwnAvatarDataOutgoing>(
        OwnAvatarDataOutgoing.of({
          ...shown,
          avInvId: avatar.invId,
          landPetInvId: owner.pets.get(avatar.landPetInvIdx)?.invId ?? 0,
          oceanPetInvId: owner.pets.get(avatar.oceanPetInvIdx)?.invId ?? 0,
        }),
      )
    } else {
      await client.send<AvatarDataOutgoing>(
        AvatarDataOutgoing.of({
          ...shown,
          room: packet.room,
          pet: owner.petWith(avatar),
        }),
      )
    }

    if (packet.items === NONE) return

    const full = own && packet.items === ALL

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
