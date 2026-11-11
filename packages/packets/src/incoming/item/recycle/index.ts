import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Recycles clothing
 * @class
 */
export class ItemRecycleIncoming extends SmartFox.xt(Incoming.ItemRecycle, {
  /**
   * The items' places in the inventory
   */
  invIds: SmartFox.rest(Field.int32()),
}) {}
