import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The recycled clothing
 * @class
 */
export class ItemRecycleOutgoing extends SmartFox.xt(Outgoing.ItemRecycle, {
  /**
   * How many were recycled
   */
  count: Field.int32(),
  /**
   * The new gems, or -1
   */
  gems: Field.int32(),
  /**
   * The recycled places
   */
  invIds: SmartFox.rest(Field.int32()),
}) {}
