import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * An adventure was left
 * @class
 */
export class QuestExitOutgoing extends SmartFox.xt(Outgoing.QuestExit, {}) {}

/**
 * Sends a player out of an adventure
 * @class
 */
export class QuestExitTypeOutgoing extends SmartFox.xt(Outgoing.QuestExitType, {
  /**
   * How the player is sent out
   */
  exitType: Field.string(),
}) {}
