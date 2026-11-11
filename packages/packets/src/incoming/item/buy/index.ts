import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Buys clothing
 * @class
 */
export class ItemBuyIncoming extends SmartFox.xt(Incoming.ItemBuy, {
  /**
   * The shop's list id
   */
  shopId: Field.int32(),
  /**
   * The count
   */
  quantity: Field.int32(),
  /**
   * The item, or its diamond entry
   */
  defId: Field.int32(),
  /**
   * Which of its colours
   */
  colorIndex: Field.int32(),
  /**
   * Whether it was bought with diamonds
   */
  diamond: Field.int32(),
  /**
   * The charm's den item, or -1
   */
  targetInvId: Field.int32(),
  /**
   * The den item's owner
   */
  targetUserName: Field.string(),
}) {}
