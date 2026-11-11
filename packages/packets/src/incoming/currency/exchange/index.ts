import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Exchanges one currency for another
 * @class
 */
export class CurrencyExchangeIncoming extends SmartFox.xt(
  Incoming.CurrencyExchange,
  {
    /**
     * The shop's list id
     */
    shopId: Field.int32(),
    /**
     * The exchange's definition id
     */
    defId: Field.int32(),
  },
) {}
