import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Counts a visit to a wall
 * @class
 */
export class WallVisitIncoming extends SmartFox.xt(Incoming.WallVisit, {
  /**
   * Whose wall
   */
  userName: Field.string(),
}) {}
