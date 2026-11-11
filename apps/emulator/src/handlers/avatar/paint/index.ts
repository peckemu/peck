import { inject, injectable } from '@needle-di/core'
import { AvatarRepository } from '@peck/database'
import {
  AvatarDataOutgoing,
  AvatarPaintIncoming,
  AvatarPaintOutgoing,
  NameBarOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * The bits a name bar has
 */
const NAME_BAR_BITS = 0x000fffff

/**
 * Recolours the player's animal
 * @class
 */
@injectable()
@signedIn
export class AvatarPaintHandler {
  /**
   * Keeps animals
   */
  private readonly avatars = inject<AvatarRepository>(AvatarRepository)

  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Saves the colours and shows the room
   * @param session who sent it
   * @param packet the new colours
   */
  @Guards.limit(5, 5_000)
  @on<AvatarPaintIncoming>(AvatarPaintIncoming)
  public async paint(
    session: Session<GameClient>,
    packet: AvatarPaintIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const { avatar } = player
    if (!avatar) {
      return client.send<AvatarPaintOutgoing>(
        AvatarPaintOutgoing.refused(packet.room),
      )
    }

    const nameBarData = AvatarPaintHandler.isNameBar(packet.nameBar)
      ? packet.nameBar
      : player.nameBarData
    const renamed = nameBarData !== player.nameBarData

    avatar.colors = [packet.color1, packet.color2, packet.color3]
    player.nameBarData = nameBarData
    await this.avatars.paint(
      player.gameId,
      avatar.perUserId,
      avatar.colors,
      nameBarData,
    )

    await client.send<AvatarPaintOutgoing>(
      AvatarPaintOutgoing.painted(packet.room),
    )

    const { room } = player
    if (!room) return

    await this.sessions.broadcast<AvatarDataOutgoing>(
      room.id,
      AvatarDataOutgoing.of({
        room: room.id,
        userName: player.username,
        uuid: player.uuid,
        nameBar: nameBarData,
        perUserAvId: avatar.perUserId,
        avTypeId: avatar.typeId,
        customAvId: avatar.customId,
        color1: packet.color1,
        color2: packet.color2,
        color3: packet.color3,
        avName: avatar.name,
        questLevel: avatar.questLevel,
        pet: player.petWith(avatar),
      }),
      client,
    )

    if (renamed) {
      await this.sessions.broadcast<NameBarOutgoing>(
        room.id,
        NameBarOutgoing.of({ room: room.id, userId: player.id, nameBarData }),
      )
    }
  }

  /**
   * Checks a name bar
   * @param nameBarData The name bar
   * @returns Whether it is
   */
  private static isNameBar(nameBarData: number): boolean {
    return (
      nameBarData >= 0 &&
      (nameBarData & ~NAME_BAR_BITS) === 0 &&
      ((nameBarData >> 16) & 0x0e) === 0
    )
  }
}
