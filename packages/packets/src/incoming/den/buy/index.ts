import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Buys a den item or den room
 * @class
 */
export class DenBuyIncoming extends SmartFox.xt(Incoming.DenBuy, {
  /**
   * 0 den item, -1 den room
   */
  kind: Field.int32(),
  /**
   * The shop's list id
   */
  shopId: Field.int32(),
  /**
   * The den item or room
   */
  defId: Field.int32(),
  /**
   * The look or slot
   */
  versionOrSlot: Field.int32(),
  /**
   * Whether it was bought with diamonds
   */
  diamond: Field.int32(),
  /**
   * The rest
   */
  rest: SmartFox.rest(Field.string()),
}) {}
