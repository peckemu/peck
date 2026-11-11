import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a visit was counted
 * @class
 */
export class WallVisitOutgoing extends SmartFox.xt(Outgoing.WallVisit, {
  /**
   * Whether it was
   */
  result: Field.int32(),
}) {}
