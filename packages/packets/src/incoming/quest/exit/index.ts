import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Leaves an adventure
 * @class
 */
export class QuestExitIncoming extends SmartFox.xt(Incoming.QuestExit, {
  /**
   * How the player leaves
   */
  exitType: Field.string(),
}) {}
