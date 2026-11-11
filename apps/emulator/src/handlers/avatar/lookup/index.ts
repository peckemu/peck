import { inject, injectable } from '@needle-di/core'
import { type Avatar, type Player } from '@peck/game'
import {
  AvatarLookupByIdIncoming,
  AvatarLookupIncoming,
  AvatarLookupOutgoing,
  LookedUpAvatar,
  LookupStatus,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { PlayerFinder } from '../../../clients/finder/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Looks a player up by name
 * @class
 */
@injectable()
@signedIn
export class AvatarLookupHandler {
  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Sends the player's animal
   * @param session who sent it
   * @param packet the name to look up
   */
  @Guards.limit(10, 5_000)
  @on<AvatarLookupIncoming>(AvatarLookupIncoming)
  public async lookup(
    session: Session<GameClient>,
    packet: AvatarLookupIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const online = this.sessions.byUsername(packet.userName)?.player ?? null
    const found = online ?? (await this.finder.find(packet.userName))

    if (!found) {
      return client.send<AvatarLookupOutgoing>(
        AvatarLookupOutgoing.of({
          room: packet.room,
          userName: packet.userName,
          status: LookupStatus.Missing,
        }),
      )
    }

    const { avatar } = found
    if (!avatar) {
      return client.send<AvatarLookupOutgoing>(
        AvatarLookupOutgoing.of({
          room: packet.room,
          userName: packet.userName,
          status: LookupStatus.Archived,
        }),
      )
    }

    await client.send<AvatarLookupOutgoing>(
      AvatarLookupOutgoing.of({
        room: packet.room,
        userName: found.username,
        uuid: found.uuid,
        status: online ? LookupStatus.Online : LookupStatus.Offline,
        avatar: lookedUp(found, avatar, online ? found.id : -1),
      }),
    )
  }
}

/**
 * Looks a player up by room id
 * @class
 */
@injectable()
@signedIn
export class AvatarLookupByIdHandler {
  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Sends the player's animal
   * @param session who sent it
   * @param packet the id to look up
   */
  @Guards.limit(10, 5_000)
  @on<AvatarLookupByIdIncoming>(AvatarLookupByIdIncoming)
  public async lookup(
    session: Session<GameClient>,
    packet: AvatarLookupByIdIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const found = this.sessions.get(packet.userId)?.player
    const avatar = found?.avatar

    if (!found || !avatar) {
      client.log.info({ userId: packet.userId }, 'no such player')
      return
    }

    await client.send<AvatarLookupOutgoing>(
      AvatarLookupOutgoing.of({
        room: packet.room,
        userName: found.username,
        uuid: found.uuid,
        status: LookupStatus.Online,
        avatar: lookedUp(found, avatar, found.id),
      }),
    )
  }
}

/**
 * A player's animal as a lookup shows it
 * @param player whose animal it is
 * @param avatar the animal
 * @param userId their session id, or -1
 */
const lookedUp = (
  player: Player,
  avatar: Avatar,
  userId: number,
): LookedUpAvatar => {
  const [color1, color2, color3] = avatar.colors
  const items = player.worn(avatar)

  return LookedUpAvatar.of({
    accountType: player.accountType,
    perUserAvId: avatar.perUserId,
    avInvId: avatar.invId,
    nameBar: player.nameBarData,
    avTypeId: avatar.typeId,
    customAvId: avatar.customId,
    color1,
    color2,
    color3,
    avName: avatar.name,
    eyesDefId: avatar.eyesDefId,
    patternDefId: avatar.patternDefId,
    questLevel: avatar.questLevel,
    itemCount: items.length,
    userId,
    pet: player.petWith(avatar),
    items,
  })
}
