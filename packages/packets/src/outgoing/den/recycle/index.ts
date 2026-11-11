import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The recycled den items or rooms
 * @class
 */
export class DenRecycleOutgoing extends SmartFox.xt(Outgoing.DenRecycle, {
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
  invIdxs: SmartFox.rest(Field.int32()),
}) {}
