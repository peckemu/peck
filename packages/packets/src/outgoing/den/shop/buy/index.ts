import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { ShopListing } from '../items/index.ts'
import { Outgoing } from '../../../headers/index.ts'

/**
 * A stand sale
 * @class
 */
export class ShopSale extends Packet.of({
  /**
   * The seller
   */
  sellerUserName: Field.string(),
  /**
   * The stand
   */
  storeInvId: Field.int32(),
  /**
   * Where it went in the buyer's inventory, or null
   */
  invIdx: Field.default(Field.optional(Field.int32()), null),
  /**
   * The stand's state afterwards, or null
   */
  state: Field.default(Field.optional(Field.int32()), null),
  /**
   * What was sold
   */
  listing: Field.packet(ShopListing),
  /**
   * The balance afterwards
   */
  balance: Field.int32(),
}) {}

/**
 * Something bought from a den shop stand
 * @class
 */
export class DenShopBuyOutgoing extends SmartFox.xt(Outgoing.DenShopBuy, {
  /**
   * Whether it was bought
   */
  bought: Field.boolean(),
  /**
   * The sale, or null
   */
  sale: Field.default(Field.optional(Field.packet(ShopSale)), null),
}) {
  /**
   * Says it couldn't be bought
   * @param room The target room
   */
  public static refused(room: number): DenShopBuyOutgoing {
    return DenShopBuyOutgoing.of({
      room,
      bought: false,
    })
  }
}
