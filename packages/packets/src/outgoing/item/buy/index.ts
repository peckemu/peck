import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * What came of a purchase
 */
export const BuyStatus = {
  /**
   * Bought
   */
  Bought: 1,

  /**
   * Couldn't be bought
   */
  Refused: 0,

  /**
   * No longer for sale
   */
  Gone: -2,
} as const

export type BuyStatus = (typeof BuyStatus)[keyof typeof BuyStatus]

/**
 * Whether clothing was bought
 * @class
 */
export class ItemBuyOutgoing extends SmartFox.xt(Outgoing.ItemBuy, {
  /**
   * What came of it
   */
  status: Field.int32(),
  /**
   * The shop's list id
   */
  shopId: Field.int32(),
  /**
   * The new balance, or empty
   */
  balance: Field.default(Field.string(), ''),
  /**
   * The balance's currency
   */
  currencyType: Field.default(Field.int32(), 0),
}) {
  /**
   * Says it couldn't be bought
   * @param room the target room
   * @param shopId the shop's list id
   * @param status why not
   */
  public static refused(
    room: number,
    shopId: number,
    status: BuyStatus = BuyStatus.Refused,
  ): ItemBuyOutgoing {
    return ItemBuyOutgoing.of({ room, status, shopId })
  }
}
