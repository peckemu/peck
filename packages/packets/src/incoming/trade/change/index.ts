import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Changes the trade list
 * @class
 */
export class TradeListChangeIncoming extends SmartFox.xt(
  Incoming.TradeListChange,
  {
    /**
     * What comes off and goes on
     */
    body: SmartFox.rest(Field.int32()),
  },
) {}
