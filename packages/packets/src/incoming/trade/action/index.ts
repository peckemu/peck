import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Changes a trade
 * @class
 */
export class TradeActionIncoming extends SmartFox.xt(Incoming.TradeAction, {
  /**
   * 0 offer, 1 answer, 2 cancel, 3 confirm
   */
  action: Field.int32(),
  /**
   * The rest
   */
  body: SmartFox.rest(Field.string()),
}) {}
