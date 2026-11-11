import { inject, injectable } from '@needle-di/core'
import { type Avatar, type Player } from '@peck/game'
import {
  AvatarListIncoming,
  AvatarListOutgoing,
  ListedAvatar,
  OwnAvatarListOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { PlayerFinder } from '../../../clients/finder/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists a player's avatars
 * @class
 */
@injectable()
@signedIn
export class AvatarListHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Sends a player's avatar list
   * @param session who sent it
   * @param packet whose animals
   */
  @on<AvatarListIncoming>(AvatarListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: AvatarListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    if (packet.userName.toLowerCase() === player.username.toLowerCase()) {
      return client.send<OwnAvatarListOutgoing>(
        OwnAvatarListOutgoing.of({
          room: packet.room,
          userName: player.username,
          slotFlags: player.avatarSlotFlags,
          uuid: player.uuid,
          avatars: ordered(player).map((avatar: Avatar): ListedAvatar =>
            ListedAvatar.of({
              perUserAvId: avatar.perUserId,
              avInvId: avatar.invId,
              avName: avatar.name,
              avTypeId: avatar.typeId,
              customAvId: avatar.customId,
            }),
          ),
        }),
      )
    }

    const other = await this.finder.find(packet.userName)
    const ids = other ? ordered(other).map(({ perUserId }) => perUserId) : []

    await client.send<AvatarListOutgoing>(
      AvatarListOutgoing.of({
        room: packet.room,
        userName: packet.userName,
        perUserAvIds: ids,
      }),
    )
  }
}

/**
 * Puts the active avatar first
 * @param player The player
 * @returns Their avatars
 */
const ordered = (player: Player): Avatar[] => {
  const rest = [...player.avatars].filter((avatar) => avatar !== player.avatar)

  return player.avatar ? [player.avatar, ...rest] : rest
}
