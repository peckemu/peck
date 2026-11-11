import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a player's trade list
 * @class
 */
export class TradeListIncoming extends SmartFox.xt(Incoming.TradeList, {
  /**
   * Whose trade list
   */
  userName: Field.string(),
}) {}
