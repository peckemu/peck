import { inject, injectable } from '@needle-di/core'
import {
  DenShopItemKind,
  DenShopRepository,
  type StandSale,
} from '@peck/database'
import { Item, type Player } from '@peck/game'
import {
  DenShopBuyIncoming,
  DenShopBuyOutgoing,
  type ShopListing,
  ShopSale,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { CURRENCIES } from '@peck/shared'
import { on, type Session } from '@netifyjs/protocol'

import { DenShopItemsHandler } from '../items/index.ts'
import { PlayerFinder } from '../../../../clients/finder/index.ts'
import { ClientManager } from '../../../../clients/manager/index.ts'
import { GameClient } from '../../../../clients/client/index.ts'

/**
 * Buys from a den shop stand
 * @class
 */
@injectable()
@signedIn
export class DenShopBuyHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Den shop stands
   */
  private readonly stands = inject<DenShopRepository>(DenShopRepository)

  /**
   * Buys from a stand
   * @param session who sent it
   * @param packet what they buy from the stand
   */
  @on<DenShopBuyIncoming>(DenShopBuyIncoming)
  public async buy(
    session: Session<GameClient>,
    packet: DenShopBuyIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const seller = await this.finder.find(packet.sellerUserName)
    const refusal = this.refusal(packet, player, seller)
    if (refusal !== null || !seller) {
      client.log.info(
        { seller: packet.sellerUserName, refusal },
        'stand purchase refused',
      )
      return client.send<DenShopBuyOutgoing>(
        DenShopBuyOutgoing.refused(packet.room),
      )
    }

    const sold = await this.stands.buy({
      buyerGameId: player.gameId,
      sellerGameId: seller.gameId,
      storeInvIdx: packet.storeInvId,
      seen: Number.parseInt(packet.state, 10) || 0,
      itemKind: packet.itemKind,
      invIdx: packet.invIdx,
      currency: packet.currency,
      cost: packet.cost,
    })

    if ('refusal' in sold) {
      client.log.info(
        { seller: seller.username, refusal: sold.refusal },
        'stand purchase refused',
      )
      return client.send<DenShopBuyOutgoing>(
        DenShopBuyOutgoing.refused(packet.room),
      )
    }

    const listing = DenShopBuyHandler.listing(packet, sold)

    this.give(player, packet.itemKind, sold)
    DenShopBuyHandler.setBalance(player, packet.currency, sold.buyerBalance)

    await client.send<DenShopBuyOutgoing>(
      DenShopBuyOutgoing.of({
        room: packet.room,
        bought: true,
        sale: ShopSale.of({
          sellerUserName: seller.username,
          storeInvId: packet.storeInvId,
          invIdx: sold.buyerInvIdx,
          state: sold.state,
          listing,
          balance: sold.buyerBalance,
        }),
      }),
    )

    await this.tellSeller(seller, packet, listing, sold)
  }

  /**
   * Checks a stand purchase
   * @param packet The packet
   * @param player The buyer
   * @param seller The seller
   * @returns The reason, or null
   */
  private refusal(
    packet: DenShopBuyIncoming,
    player: Player,
    seller: Player | null,
  ): string | null {
    const { itemKind } = packet
    if (
      itemKind !== DenShopItemKind.DenItem &&
      itemKind !== DenShopItemKind.Clothing
    ) {
      return 'not a kind'
    }

    if (!player.member) return 'members only'
    if (!seller) return 'no seller'
    if (player.room?.template.den?.ownerGameId !== seller.gameId) {
      return 'not in the den'
    }

    if (
      itemKind === DenShopItemKind.Clothing &&
      player.items.size >= player.clothingLimit
    ) {
      return 'no room'
    }
    if (
      itemKind === DenShopItemKind.DenItem &&
      player.denItems.length >= player.denItemLimit
    ) {
      return 'no room'
    }

    return null
  }

  /**
   * What was sold, as the client reads it
   * @param packet The packet
   * @param sold What it came to
   */
  private static listing(
    packet: DenShopBuyIncoming,
    sold: StandSale,
  ): ShopListing {
    return DenShopItemsHandler.listing(
      {
        /**
         * Its kind
         */
        itemKind: packet.itemKind,
        /**
         * Its place in the seller's inventory
         */
        invIdx: packet.invIdx,
        /**
         * What it was paid in
         */
        currency: packet.currency,
        /**
         * What it cost
         */
        cost: packet.cost,
        /**
         * Its definition id
         */
        defId: sold.defId,
        /**
         * Its colour
         */
        color: sold.color,
        /**
         * Which of its looks
         */
        version: sold.version,
      },
      true,
    )
  }

  /**
   * Gives the buyer what they bought
   * @param player The buyer
   * @param itemKind Its kind
   * @param sold What it came to
   */
  private give(player: Player, itemKind: number, sold: StandSale): void {
    if (itemKind === DenShopItemKind.Clothing) {
      player.items.add(
        new Item({
          invId: sold.buyerInvIdx,
          defId: sold.defId,
          color: sold.color,
        }),
      )
      return
    }

    player.denItems.push({
      invIdx: sold.buyerInvIdx,
      defId: sold.defId,
      categoryId: 0,
      version: sold.version,
      x: 0,
      y: 0,
      flipped: false,
      userNameLink: '',
      denStoreInvIdx: 0,
    })
  }

  /**
   * Tells the seller what they sold
   * @param seller The seller
   * @param packet The packet
   * @param listing What was sold
   * @param sold What it came to
   */
  private async tellSeller(
    seller: Player,
    packet: DenShopBuyIncoming,
    listing: ShopListing,
    sold: StandSale,
  ): Promise<void> {
    const session = this.sessions.byPlayer(seller.gameId)
    const online = session?.player
    if (!session || !online) return

    if (packet.itemKind === DenShopItemKind.Clothing) {
      if (online.items.get(packet.invIdx)) online.items.remove(packet.invIdx)
    } else {
      const kept = online.denItems.filter(
        ({ invIdx }) => invIdx !== packet.invIdx,
      )
      online.denItems.splice(0, online.denItems.length, ...kept)
    }

    DenShopBuyHandler.setBalance(online, packet.currency, sold.sellerBalance)

    await session.send<DenShopBuyOutgoing>(
      DenShopBuyOutgoing.of({
        room: -1,
        bought: true,
        sale: ShopSale.of({
          sellerUserName: seller.username,
          storeInvId: packet.storeInvId,
          listing,
          balance: sold.sellerBalance,
        }),
      }),
    )
  }

  /**
   * Sets a player's balance in one currency
   * @param player The player
   * @param currency The currency
   * @param balance The balance
   */
  private static setBalance(
    player: Player,
    currency: number,
    balance: number,
  ): void {
    const name = CURRENCIES[currency]
    if (name) player.wallet.set(name, balance)
  }
}
