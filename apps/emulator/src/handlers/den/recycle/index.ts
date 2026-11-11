import { inject, injectable } from '@needle-di/core'
import { DenRepository, type Recycling, ShopRepository } from '@peck/database'
import {
  Den,
  type OwnedDenItem,
  type Player,
  Prices,
  RoomManager,
} from '@peck/game'
import {
  type DenItemsOutgoing,
  DenRecycleIncoming,
  DenRecycleOutgoing,
  type DenStateOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { DenView } from '../view/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Den rooms are recycled
 */
const ROOMS = -1

/**
 * Recycles den items or den rooms for gems
 * @class
 */
@injectable()
@signedIn
export class DenRecycleHandler {
  /**
   * Works out prices
   */
  private readonly prices = inject<Prices>(Prices)

  /**
   * Shows den items
   */
  private readonly view = inject<DenView>(DenView)

  /**
   * Recycles things
   */
  private readonly shops = inject<ShopRepository>(ShopRepository)

  /**
   * Saves dens
   */
  private readonly dens = inject<DenRepository>(DenRepository)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Recycles items
   * @param session who sent it
   * @param packet what to recycle
   */
  @on<DenRecycleIncoming>(DenRecycleIncoming)
  public async recycle(
    session: Session<GameClient>,
    packet: DenRecycleIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const rooms = packet.kind === ROOMS
    const invIdxs = DenRecycleHandler.invIdxs(packet.invIdxs)

    const entries = rooms
      ? this.roomsOf(player, invIdxs)
      : this.itemsOf(player, invIdxs)
    if (entries.length === 0) {
      return client.send<DenRecycleOutgoing>(
        DenRecycleOutgoing.of({
          room: packet.room,
          count: [].length,
          gems: [].length > 0 ? -1 : -1,
          invIdxs: [],
        }),
      )
    }

    const kind = rooms ? 'den-room' : 'den-item'
    const { recycled, gems } = await this.shops.recycle(
      player.gameId,
      kind,
      entries,
    )

    player.wallet.set('gems', gems)
    await client.send<DenRecycleOutgoing>(
      DenRecycleOutgoing.of({
        room: packet.room,
        count: recycled.length,
        gems: recycled.length > 0 ? gems : -1,
        invIdxs: recycled,
      }),
    )

    if (rooms) {
      DenRecycleHandler.removeRooms(player, recycled)
      await this.dens.forget(player.gameId, recycled)
      return
    }

    const placed = DenRecycleHandler.removeItems(player, recycled)

    await client.send<DenItemsOutgoing>(this.view.items(-1, player))
    await this.clearDen(player, placed)
  }

  /**
   * Picks recyclable den rooms
   * @param player The player
   * @param invIdxs The wanted rooms
   * @returns What can be recycled
   */
  private roomsOf(player: Player, invIdxs: readonly number[]): Recycling[] {
    return invIdxs.flatMap((invIdx) => {
      const room = player.denRooms.find((each) => each.invIdx === invIdx)
      if (!room || invIdx <= 0 || invIdx === player.activeDenInvIdx) return []

      return [
        {
          invIdx,
          defId: room.defId,
          gems: this.prices.denRoomRecycle(room.defId),
        },
      ]
    })
  }

  /**
   * Picks recyclable den items
   * @param player The player
   * @param invIdxs The wanted items
   * @returns What can be recycled
   */
  private itemsOf(player: Player, invIdxs: readonly number[]): Recycling[] {
    return invIdxs.flatMap((invIdx) => {
      const item = player.denItems.find((each) => each.invIdx === invIdx)
      if (item?.denStoreInvIdx !== 0 || Den.unapproved(item)) return []

      return [
        {
          invIdx,
          defId: item.defId,
          gems: this.prices.denItemRecycle(item.defId),
        },
      ]
    })
  }

  /**
   * Removes recycled items from the den
   * @param player The owner
   * @param placed The placed recycled items
   */
  private async clearDen(
    player: Player,
    placed: readonly OwnedDenItem[],
  ): Promise<void> {
    if (placed.length === 0) return

    const den = this.rooms.instancesOf(`den${player.username}`)[0]
    if (!den) return

    const items = placed.map((item) => ({ ...item, categoryId: 0 }))
    await this.sessions.broadcast<DenStateOutgoing>(
      den.id,
      this.view.layout(den.id, items),
    )
  }

  /**
   * Reads den item places
   * @param text The places
   * @returns The unique places
   */
  private static invIdxs(text: string): number[] {
    const invIdxs = text
      .split(',')
      .filter((part) => part !== '')
      .map(Number)
      .filter(Number.isSafeInteger)

    return [...new Set(invIdxs)]
  }

  /**
   * Takes recycled den rooms from the player
   * @param player The player
   * @param recycled The rooms recycled
   */
  private static removeRooms(
    player: Player,
    recycled: readonly number[],
  ): void {
    const kept = player.denRooms.filter(
      ({ invIdx }) => !recycled.includes(invIdx),
    )
    player.denRooms.splice(0, player.denRooms.length, ...kept)
  }

  /**
   * Takes recycled den items from the player
   * @param player The player
   * @param recycled The items recycled
   * @returns The placed recycled items
   */
  private static removeItems(
    player: Player,
    recycled: readonly number[],
  ): OwnedDenItem[] {
    const placed = player.denItems.filter(
      ({ invIdx, categoryId }) => recycled.includes(invIdx) && categoryId !== 0,
    )

    const kept = player.denItems
      .filter(({ invIdx }) => !recycled.includes(invIdx))
      .map((item) =>
        recycled.includes(item.denStoreInvIdx)
          ? { ...item, denStoreInvIdx: 0 }
          : item,
      )
    player.denItems.splice(0, player.denItems.length, ...kept)

    for (const item of player.items) {
      if (recycled.includes(item.denStoreInvIdx)) item.denStoreInvIdx = 0
    }

    return placed
  }
}
