import { inject, injectable } from '@needle-di/core'
import { AvatarRepository } from '@peck/database'
import { type Avatar, AvatarRules, type Player } from '@peck/game'
import {
  AvatarSwitchIncoming,
  AvatarSwitchOutgoing,
  OwnAvatarSwitchOutgoing,
  SwitchedAvatar,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Switches the player's animal
 * @class
 */
@injectable()
@signedIn
export class AvatarSwitchHandler {
  /**
   * Keeps animals
   */
  private readonly avatars = inject<AvatarRepository>(AvatarRepository)

  /**
   * What animals can do
   */
  private readonly rules = inject<AvatarRules>(AvatarRules)

  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Switches the animal and shows the room
   * @param session who sent it
   * @param packet the animal to switch to
   */
  @Guards.limit(5, 5_000)
  @on<AvatarSwitchIncoming>(AvatarSwitchIncoming)
  public async swap(
    session: Session<GameClient>,
    packet: AvatarSwitchIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const next = player.findAvatar(packet.perUserAvId)
    const refusal = this.refusal(player, next)
    if (refusal !== null || !next) {
      client.log.info({ refusal }, 'animal switch refused')
      return client.send<OwnAvatarSwitchOutgoing>(
        OwnAvatarSwitchOutgoing.refused(packet.room),
      )
    }

    player.play(next.invId)
    await this.avatars.switch(player.gameId, next.perUserId)

    const pet = player.petWith(next)
    const [color1, color2, color3] = next.colors
    const avatar = SwitchedAvatar.of({
      userId: player.id,
      perUserAvId: next.perUserId,
      avInvId: next.invId,
      customAvId: next.customId,
      avTypeId: next.typeId,
      color1,
      color2,
      color3,
      avName: next.name,
    })

    await client.send<OwnAvatarSwitchOutgoing>(
      OwnAvatarSwitchOutgoing.of({
        room: packet.room,
        avatar,
        petInvId: pet?.invId ?? 0,
        questLevel: next.questLevel,
      }),
    )

    const { room } = player
    if (!room || !player.shown) return

    await this.sessions.broadcast<AvatarSwitchOutgoing>(
      room.id,
      AvatarSwitchOutgoing.of({
        room: room.id,
        avatar,
        pet,
        questLevel: next.questLevel,
      }),
      client,
    )
  }

  /**
   * Finds why the player can't switch
   * @param player The player
   * @param avatar The wanted animal
   * @returns The reason, or null
   */
  private refusal(player: Player, avatar: Avatar | null): string | null {
    if (!avatar) return 'no such animal'
    if (!AvatarRules.usable(player, avatar)) return 'slot locked'
    if (!player.member && this.rules.membersOnly(avatar.typeId)) {
      return 'members only'
    }

    const ocean = player.room?.template.enviroType === 1
    if (player.room && !this.rules.fits(avatar.typeId, ocean)) {
      return 'not an animal for this room'
    }

    return null
  }
}
