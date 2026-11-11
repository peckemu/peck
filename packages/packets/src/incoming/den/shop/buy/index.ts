import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../../headers/index.ts'

/**
 * Buys from a den shop stand
 * @class
 */
export class DenShopBuyIncoming extends SmartFox.xt(Incoming.DenShopBuy, {
  /**
   * The seller
   */
  sellerUserName: Field.string(),
  /**
   * The stand
   */
  storeInvId: Field.int32(),
  /**
   * The stand's state the buyer saw
   */
  state: Field.string(),
  /**
   * Den item 0, pet 1 or clothing 2
   */
  itemKind: Field.int32(),
  /**
   * Its place in the seller's inventory
   */
  invIdx: Field.int32(),
  /**
   * The currency the buyer saw
   */
  currency: Field.int32(),
  /**
   * The cost the buyer saw
   */
  cost: Field.int32(),
}) {}
