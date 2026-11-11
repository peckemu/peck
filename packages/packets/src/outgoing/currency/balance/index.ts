import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A balance changed
 * @class
 */
export class CurrencyOutgoing extends SmartFox.xt(Outgoing.Currency, {
  /**
   * The currency
   */
  currency: Field.int32(),
  /**
   * The balance now
   */
  balance: Field.int32(),
  /**
   * Why it changed
   */
  reason: Field.int32(),
}) {}
