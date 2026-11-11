import { inject, injectable } from '@needle-di/core'
import { DenRepository } from '@peck/database'
import {
  AvatarRules,
  DenRoomCatalogue,
  type DenRoomTemplate,
  DenRules,
  type Player,
  type Room,
  RoomManager,
} from '@peck/game'
import {
  DenChangeIncoming,
  DenChangeOutgoing,
  type DenItemsOutgoing,
  type DenStateOutgoing,
  RoomJoinError,
  RoomJoinOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { DenView } from '../view/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * The ocean
 */
const OCEAN = 1

/**
 * Switches the player's den room
 * @class
 */
@injectable()
@signedIn
export class DenChangeHandler {
  /**
   * Saves dens
   */
  private readonly dens = inject<DenRepository>(DenRepository)

  /**
   * Every den room
   */
  private readonly denRooms = inject<DenRoomCatalogue>(DenRoomCatalogue)

  /**
   * What animals can do
   */
  private readonly animals = inject<AvatarRules>(AvatarRules)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Shows players dens
   */
  private readonly view = inject<DenView>(DenView)

  /**
   * Switches the den room
   * @param session who sent it
   * @param packet the den they picked
   */
  @Guards.limit(5, 5_000)
  @on<DenChangeIncoming>(DenChangeIncoming)
  public async change(
    session: Session<GameClient>,
    packet: DenChangeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const { avatar } = player

    const owned = player.denRooms.find(({ invIdx }) => invIdx === packet.invIdx)
    const denRoom = owned ? this.denRooms.get(owned.defId) : null
    const refusal = this.refusal(player, denRoom)

    if (refusal !== null || !owned || !denRoom || !avatar) {
      client.log.info({ refusal }, 'den change refused')
      if (refusal === RoomJoinError.DenOceanChange) {
        return client.send<RoomJoinOutgoing>(
          RoomJoinOutgoing.refused(packet.room, refusal, player.username),
        )
      }
      return client.send<DenChangeOutgoing>(
        DenChangeOutgoing.refused(packet.room),
      )
    }

    await this.arrange(player, owned.invIdx)

    const ocean = denRoom.enviroType === OCEAN
    await client.send<DenChangeOutgoing>(
      DenChangeOutgoing.of({
        room: packet.room,
        defId: denRoom.defId,
        perUserAvId: avatar.perUserId,
        activePetInvId: player.petOut(ocean)?.invId ?? 0,
      }),
    )

    const den = this.rooms.moveDen(player.username, player.gameId, denRoom)
    await client.send<DenStateOutgoing>(
      this.view.state(den?.id ?? packet.room, player),
    )
    await client.send<DenItemsOutgoing>(this.view.items(-1, player))

    if (den) await this.showVisitors(client, den, ocean)
  }

  /**
   * Finds why the player can't switch
   * @param player The player
   * @param denRoom The wanted den room
   * @returns The reason, or null
   */
  private refusal(
    player: Player,
    denRoom: DenRoomTemplate | null,
  ): string | null {
    const { avatar } = player
    if (!avatar) return 'no animal'
    if (!denRoom) return 'no such den room'
    if (
      denRoom.enviroType === OCEAN &&
      !this.animals.fits(avatar.typeId, true)
    ) {
      return RoomJoinError.DenOceanChange
    }

    return null
  }

  /**
   * Swaps the den rooms' layouts
   * @param player The owner
   * @param to The den room now in use
   */
  private async arrange(player: Player, to: number): Promise<void> {
    const from = player.activeDenInvIdx
    if (from === to) return

    const left = DenRules.layoutOf(player)
    const coming = await this.dens.layout(player.gameId, to)

    DenRules.clear(player)
    const placed = DenRules.arrange(player, coming)
    player.activeDenInvIdx = to

    await this.dens.switch(player.gameId, { from, to, left, placed })
  }

  /**
   * Shows everyone in the den its new room
   * @param owner The owner's session
   * @param den The den
   * @param ocean Whether it is in the ocean
   */
  private async showVisitors(
    owner: GameClient,
    den: Room,
    ocean: boolean,
  ): Promise<void> {
    const { player } = owner
    if (!player) return

    if (player.room === den) await this.sessions.introduce(owner)

    for (const visitor of this.sessions.inRoom(den.id)) {
      const typeId = visitor.player?.avatar?.typeId
      if (visitor === owner || typeId === undefined) continue

      if (ocean && !this.animals.fits(typeId, true)) {
        await this.view.sendHome(visitor)
        continue
      }

      await this.view.show(visitor, player, den)
    }
  }
}
