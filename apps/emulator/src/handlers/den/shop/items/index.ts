import { inject, injectable } from '@needle-di/core'
import {
  DenShopItemKind,
  DenShopRepository,
  type StandListing,
} from '@peck/database'
import {
  DenShopItemsIncoming,
  DenShopItemsOutgoing,
  ShopItemLook,
  ShopListing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { PlayerFinder } from '../../../../clients/finder/index.ts'
import { GameClient } from '../../../../clients/client/index.ts'

/**
 * Shows a stand's stock
 * @class
 */
@injectable()
@signedIn
export class DenShopItemsHandler {
  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Den shop stands
   */
  private readonly stands = inject<DenShopRepository>(DenShopRepository)

  /**
   * Sends the stand's listings
   * @param session who sent it
   * @param packet whose stand
   */
  @on<DenShopItemsIncoming>(DenShopItemsIncoming)
  public async items(
    session: Session<GameClient>,
    packet: DenShopItemsIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const owner = await this.finder.find(packet.ownerUserName)
    const stand = owner
      ? await this.stands.stand(owner.gameId, packet.storeInvId)
      : null

    if (!owner || !stand) {
      return client.send<DenShopItemsOutgoing>(
        DenShopItemsOutgoing.missing(packet.room),
      )
    }

    const own = owner.gameId === player.gameId

    await client.send<DenShopItemsOutgoing>(
      DenShopItemsOutgoing.of({
        room: packet.room,
        count: stand.listings.length,
        state: stand.state,
        listings: stand.listings.map((listing) =>
          DenShopItemsHandler.listing(listing, !own),
        ),
      }),
    )
  }

  /**
   * A listing as the client reads it
   * @param listing what's on the stand
   * @param looks whether the shopper needs its looks
   */
  public static listing(listing: StandListing, looks: boolean): ShopListing {
    const clothing = listing.itemKind === DenShopItemKind.Clothing

    return ShopListing.of({
      currency: listing.currency,
      cost: listing.cost,
      itemKind: listing.itemKind,
      invIdx: listing.invIdx,
      defId: listing.defId,
      color: looks && clothing ? listing.color : null,
      look:
        looks && !clothing
          ? ShopItemLook.of({ version: listing.version })
          : null,
    })
  }
}
