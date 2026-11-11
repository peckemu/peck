import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Keeps or turns down a treasure
 * @class
 */
export class QuestTreasureIncoming extends SmartFox.xt(Incoming.QuestTreasure, {
  /**
   * The treasure
   */
  actorId: Field.string(),
  /**
   * Whether it is kept
   */
  keep: Field.int32(),
}) {}
