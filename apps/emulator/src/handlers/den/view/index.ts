import { inject, injectable } from '@needle-di/core'
import {
  DenItemCatalogue,
  type OwnedDenItem,
  type Pet,
  type Player,
  type Room,
  RoomManager,
} from '@peck/game'
import {
  DenItemsOutgoing,
  DenPet,
  DenStateOutgoing,
  FramedMasterpiece,
  InventoryDenItem,
  MannequinLook,
  PlacedDenItem,
  RoomJoinOutgoing,
  RoomPropertiesOutgoing,
  ShownMasterpiece,
} from '@peck/packets'
import { RoomJoinType } from '@peck/shared'

import { type Config } from '../../../config/index.ts'
import { PartyVenues } from '../../party/venue/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { type GameClient } from '../../../clients/client/index.ts'
import { ConfigToken } from '../../../tokens/index.ts'

/**
 * Shows players a den
 * @class
 */
@injectable()
export class DenView {
  /**
   * The emulator config
   */
  private readonly config = inject<Config>(ConfigToken)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Puts players in rooms
   */
  private readonly venues = inject<PartyVenues>(PartyVenues)

  /**
   * Every den item
   */
  private readonly denItems = inject<DenItemCatalogue>(DenItemCatalogue)

  /**
   * Shows a player the den they are in
   * @param session The player's session
   * @param owner The den's owner
   * @param room The den
   */
  public async show(
    session: GameClient,
    owner: Player,
    room: Room,
  ): Promise<void> {
    const { player } = session
    const avatar = player?.avatar
    const { den } = room.template
    if (!player || !avatar || !den) return

    await session.send<RoomJoinOutgoing>(
      RoomJoinOutgoing.joinedRoom({
        name: room.name,
        id: room.id,
        users: room.size,
        capacity: room.capacity,
        displayName: room.template.displayName,
        displayNameId: 0,
        perUserAvId: avatar.perUserId,
        activePetInvId: player.petOut(false)?.invId ?? 0,
        den: true,
      }),
    )

    await session.send<RoomPropertiesOutgoing>(
      RoomPropertiesOutgoing.den(room.id, {
        pathName: den.pathName,
        enviroType: room.template.enviroType,
        denDefId: den.defId,
        roomDefId: room.template.defId,
      }),
    )

    await this.sessions.introduce(session)
    await session.send<DenStateOutgoing>(this.state(room.id, owner))
  }

  /**
   * Sends a player to the start room
   * @param session The player's session
   */
  public async sendHome(session: GameClient): Promise<void> {
    const { player } = session
    if (!player) return

    const from = player.roomId
    const placement = this.rooms.join(
      player,
      this.config.startRoom,
      RoomJoinType.Auto,
    )

    if (placement.room) {
      await this.venues.enter(session, placement.room, from)
    }
  }

  /**
   * Describes the placed den items
   * @param roomId The target room
   * @param owner The den's owner
   */
  public state(roomId: number, owner: Player): DenStateOutgoing {
    const placed = owner.denItems.filter(({ categoryId }) => categoryId !== 0)

    return this.layout(roomId, placed, owner.placedPets)
  }

  /**
   * Says where some den items and pets stand
   * @param roomId The den's id
   * @param items The den items
   * @param pets The pets
   */
  public layout(
    roomId: number,
    items: readonly OwnedDenItem[],
    pets: readonly Pet[] = [],
  ): DenStateOutgoing {
    return DenStateOutgoing.of({
      room: roomId,
      itemCount: items.length,
      petCount: pets.length,
      items: items.map((item) => this.shown(item)),
      pets: pets.map((pet) => DenPet.of(pet)),
    })
  }

  /**
   * Lists a player's den items and placed pets
   * @param roomId The target room
   * @param player The owner
   */
  public items(roomId: number, player: Player): DenItemsOutgoing {
    const pets = player.placedPets.map(({ invId }) => invId)

    return DenItemsOutgoing.of({
      room: roomId,
      activeDenIdx: player.activeDenInvIdx,
      itemCount: player.denItems.length,
      petCount: pets.length,
      items: player.denItems.map((item) =>
        InventoryDenItem.of({
          invIdx: item.invIdx,
          defId: item.defId,
          categoryId: item.categoryId,
          version: item.version,
          masterpiece: FramedMasterpiece.of(item.masterpiece ?? {}),
          mannequin: this.mannequin(item.defId),
          denStoreInvIdx: item.denStoreInvIdx,
        }),
      ),
      pets,
    })
  }

  /**
   * A den item as visitors see it
   * @param item The den item
   */
  private shown(item: OwnedDenItem): PlacedDenItem {
    const placed = item.categoryId !== 0
    const art = item.masterpiece

    return PlacedDenItem.of({
      invIdx: item.invIdx,
      defId: item.defId,
      placed,
      x: placed ? item.x : 0,
      y: placed ? item.y : 0,
      version: item.version,
      flipped: placed && item.flipped,
      userNameLink: item.userNameLink,
      masterpiece: ShownMasterpiece.of(art?.approved === true ? art : {}),
      mannequin: this.mannequin(item.defId),
      ecoConsumerState: item.ecoConsumerState ?? 0,
    })
  }

  /**
   * A bare mannequin, or null
   * @param defId The den item's definition id
   */
  private mannequin(defId: number): MannequinLook | null {
    return this.denItems.isMannequin(defId) ? MannequinLook.of({}) : null
  }
}
