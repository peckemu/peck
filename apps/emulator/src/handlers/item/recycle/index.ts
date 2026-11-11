import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Recycling, ShopRepository } from '@peck/database'
import { type Player, Prices } from '@peck/game'
import {
  ItemChangeOutgoing,
  ItemRecycleIncoming,
  ItemRecycleOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Recycles clothing for gems
 * @class
 */
@injectable()
@signedIn
export class ItemRecycleHandler {
  /**
   * Works out prices
   */
  private readonly prices = inject<Prices>(Prices)

  /**
   * Recycles things
   */
  private readonly shops = inject<ShopRepository>(ShopRepository)

  /**
   * Recycles items
   * @param session who sent it
   * @param packet what goes in the bin
   */
  @on<ItemRecycleIncoming>(ItemRecycleIncoming)
  public async recycle(
    session: Session<GameClient>,
    packet: ItemRecycleIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const entries = this.recyclable(player, packet.invIds)
    if (entries.length === 0) {
      return client.send<ItemRecycleOutgoing>(
        ItemRecycleOutgoing.of({
          room: packet.room,
          count: [].length,
          gems: [].length > 0 ? -1 : -1,
          invIds: [],
        }),
      )
    }

    const { recycled, gems } = await this.shops.recycle(
      player.gameId,
      'clothing',
      entries,
    )

    for (const invId of recycled) player.items.remove(invId)
    player.wallet.set('gems', gems)

    await client.send<ItemRecycleOutgoing>(
      ItemRecycleOutgoing.of({
        room: packet.room,
        count: recycled.length,
        gems: recycled.length > 0 ? gems : -1,
        invIds: recycled,
      }),
    )

    if (recycled.length === 0 || !player.avatar) return

    await client.send<ItemChangeOutgoing>(
      ItemChangeOutgoing.of({
        perUserAvId: player.avatar.perUserId,
        userName: player.username,
        change: { added: [], removed: recycled },
      }),
    )
  }

  /**
   * Picks what can be recycled
   * @param player The player
   * @param invIds The wanted items
   * @returns What can be recycled
   */
  private recyclable(player: Player, invIds: readonly number[]): Recycling[] {
    return [...new Set(invIds)].flatMap((invIdx) => {
      const item = player.items.get(invIdx)
      if (item?.denStoreInvIdx !== 0) return []

      return [
        {
          invIdx,
          defId: item.defId,
          gems: this.prices.clothingRecycle(item.defId),
        },
      ]
    })
  }
}
