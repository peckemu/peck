import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Answers an adventure's question
 * @class
 */
export class QuestAnswerIncoming extends SmartFox.xt(Incoming.QuestAnswer, {
  /**
   * The actor that asked
   */
  actorName: Field.string(),
  /**
   * The state asked about
   */
  actorState: Field.int32(),
  /**
   * Whether the answer is yes
   */
  yes: Field.int32(),
}) {}
