import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Sends the busy state
 * @class
 */
export class TradeBusyIncoming extends SmartFox.xt(Incoming.TradeBusy, {
  /**
   * Whether they are busy
   */
  busy: Field.int32(),
}) {}
